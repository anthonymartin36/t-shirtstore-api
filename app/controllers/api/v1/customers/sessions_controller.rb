class Api::V1::Customers::SessionsController < Devise::SessionsController
  respond_to :json

  def create
    customer = Customer.find_by(email: params.dig(:customer, :email)&.downcase&.strip)

    if customer&.valid_password?(params.dig(:customer, :password))
      unless customer.active_for_authentication?
        return render json: { error: customer.inactive_message }, status: :unauthorized
      end
      complete_sign_in(customer, :ok)
    else
      render json: { error: 'Invalid email or password' }, status: :unauthorized
    end
  end

  def destroy
    super
  rescue JWT::DecodeError => e
    Rails.logger.warn "JWT revocation skipped — could not decode token: #{e.message}"
    respond_to_on_destroy
  end

  private

  def complete_sign_in(customer, status)
    GuestMerger.call(guest_token: cookies[:guest_token], customer: customer)
    cookies[:guest_token] = {
      value:     customer.user.guest_token,
      expires:   1.year.from_now,
      httponly:  true,
      secure:    Rails.env.production?,
      same_site: Rails.env.production? ? :none : :lax
    }

    token, payload = Warden::JWTAuth::UserEncoder.new.call(customer, :customer, nil)
    customer.on_jwt_dispatch(token, payload)
    response.headers['Authorization'] = "Bearer #{token}"

    render json: { customer: customer.slice(:id, :email), token: token }, status: status
  end

  def respond_to_on_destroy
    head :no_content
  end
end
