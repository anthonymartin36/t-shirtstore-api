class Api::V1::Customers::GoogleController < ApplicationController
  before_action :verify_google_token, only: [:login, :register]

  # POST /api/v1/glogin  { "id_token": "..." }
  def login
    customer = Customer.find_by(provider: "google", uid: @google["sub"]) ||
               Customer.find_by(email: @google["email"])

    if customer
      customer.update!(provider: "google", uid: @google["sub"])
      complete_sign_in(customer, :ok)
    else
      render json: { error: "No account found. Please register first." }, status: :not_found
    end
  rescue ActiveRecord::RecordInvalid => e
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_entity
  end

  # POST /api/v1/gregister  { "id_token": "..." }
  def register
    if Customer.exists?(email: @google["email"])
      render json: { error: "An account already exists. Please log in." }, status: :conflict
      return
    end

    # Clear any stale UID association left by a previous session bug
    stale = Customer.find_by(provider: "google", uid: @google["sub"])
    stale&.update_columns(provider: nil, uid: nil)

    # If the current session's User already belongs to another customer (e.g. a
    # previous login's cookie is still set), allocate a fresh User so we don't
    # violate the unique constraint on customers.user_id.
    user = current_user.customer.nil? ? current_user : User.create!(guest_token: SecureRandom.uuid)

    customer = Customer.create!(
      email:    @google["email"],
      password: Devise.friendly_token[0, 20],
      provider: "google",
      uid:      @google["sub"],
      user:     user
    )
    complete_sign_in(customer, :created)
  rescue ActiveRecord::RecordInvalid => e
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_entity
  end

  # DELETE /api/v1/glogout  (with Authorization: Bearer ...)
  # devise-jwt revokes the token on this path before the action runs
  def logout
    head :no_content
  rescue NoMethodError, JWT::DecodeError => e
    Rails.logger.warn "JWT revocation skipped: #{e.message}"
    head :no_content
  end

  private

  def verify_google_token
    @google = Auth0Token.verify!(params.require(:id_token))
  rescue Auth0Token::Invalid, ActionController::ParameterMissing
    render json: { error: "Invalid Google token" }, status: :unauthorized
  end

  def complete_sign_in(customer, status)
    GuestMerger.call(guest_token: cookies[:guest_token], customer: customer)
    cookies[:guest_token] = {
      value:     customer.user.guest_token,
      expires:   1.year.from_now,
      httponly:  true,
      secure:    Rails.env.production?,
      same_site: Rails.env.production? ? :none : :lax
    }
    customer.touch(:updated_at)

    token, payload = Warden::JWTAuth::UserEncoder.new.call(customer, :customer, nil)
    Rails.logger.debug "[complete_sign_in] dispatching JWT jti=#{payload['jti']} for customer=#{customer.id}"
    customer.on_jwt_dispatch(token, payload)
    response.headers['Authorization'] = "Bearer #{token}"

    render json: { customer: customer.slice(:id, :email), token: token }, status: status
  end
end
