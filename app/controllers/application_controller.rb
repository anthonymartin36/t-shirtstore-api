class ApplicationController < ActionController::Base
  protect_from_forgery with: :null_session, prepend: true
  skip_before_action :verify_authenticity_token, if: -> { request.format.json? || request.content_type&.include?('application/json') }

  before_action :set_request_context
  before_action :set_guest_token
  before_action :set_current_user

  private

  def set_request_context
    Current.request_ip = request.remote_ip
    Current.user_agent = request.user_agent
  end

  def set_guest_token
    unless cookies[:guest_token]
      cookies[:guest_token] = {
        value:     SecureRandom.uuid,
        expires:   1.year.from_now,
        httponly:  true,
        secure:    Rails.env.production?,
        same_site: Rails.env.production? ? :none : :lax
      }
    end
  end

  def set_current_user 
    @current_user ||= User.find_or_create_by(guest_token: cookies[:guest_token])
  end

  def current_user
    @current_user
  end

  def current_customer
    @current_customer ||= warden.authenticate(scope: :customer)
  rescue StandardError
    nil
  end

  def acting_user
    current_customer&.user || current_user
  end
end
