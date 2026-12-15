# T-ShirtStore React tailwind frontend/Rails backend API
### Online T-Shirt Store

## Description

  Given our current econimic situation, its time to get entrepreneurial, so time to sell some items online and build an online store. 
  This is an online T-Shirt store built with a Rails API backend / PostgreSQL and a JavaScript React frontend. The goal of this applicaiton is to stretch my Rails API skills and as a stretch my authentication skills. Also there are some stretch challenges using React on the front end with regards UI. Finally for this project I am using Tailwind CSS to increase my frontend design skills. So I hope you enjoy my application. 

  When starting this application, I took a demo UI from Youtube, then began the process of testing with a rails server by raising simple scaffold(model/controller including routes) commands in rails for product/t-shirts lists and individual t-shirts. Then I started on the Wishlists and Carts, building scaffolds in each, then adding logic to move from one table column to another. Then I completed the checkout phase, capturing all the purchasing, shipping and order details into four separate tables. I had an issue with running Oauth, and email logins separately. I had to set up a cookie so as to store the cart/wishlist items, then integrating them with sessions, to ensure this data would be saved. I attempted to keep consistency with the UI, and leveraged Claude AI for development of code. Finally, there were a lot of surface level issues, displaying the Sign Out an Account Details pages, protecting routes and ensuring a visual consistency around the website. Hope you enjoy.
  

## Frontend

see - https://github.com/anthonymartin36/t-shirtstore/

The frontend is a single-page application built with **React**, **TypeScript**, and **Tailwind CSS**, bundled with Vite. It communicates exclusively with the Rails API over JSON.

### Authentication — OAuth, Cookies and Sessions

Two authentication paths are supported:

- **Email / password** — the customer registers and logs in through Devise. On a successful login the Rails API returns a signed JWT in both the response body and the `Authorization` header. The token is stored in `localStorage` under the key `auth_token` and attached to every subsequent API request via a shared `superagent` wrapper (`src/apis/request.ts`).
- **Google OAuth (via Auth0)** — the Auth0 React SDK handles the browser-side OAuth flow. Once Auth0 returns a Google `id_token`, the frontend posts it to `/api/v1/glogin`. The Rails backend verifies the token against Auth0's JWKS endpoint, finds or creates the customer, and returns its own JWT in the same format as the email login path.

On the server side, Rails sets an `HttpOnly` cookie (`guest_token`) that tracks anonymous visitors before they log in. When a customer authenticates, the Rails backend merges any guest cart and wishlist data into their account and rewrites the cookie to point to their permanent user record. This means items added to the cart or wishlist before logging in are preserved after authentication.

Logout revokes the JWT server-side by deleting the matching row from the `allowlisted_jwts` table, removes `auth_token` from `localStorage`, and clears the Auth0 session.

### Context and Hooks

Global state is managed through two React Contexts, each exposed as a custom hook:

| Hook | Provider | Purpose |
| --- | --- | --- |
| `useAuth` | `AuthProvider` | Reads the JWT from `localStorage`, decodes the `customer_id` from the payload, and exposes `refreshAuth()` (called after login) and `clearAuth()` (called on logout) |
| `useDarkMode` | `DarkModeProvider` | Tracks the dark/light mode toggle and provides `toggleDarkMode()` |

Both hooks are re-exported from `src/hooks/auth.tsx` so they can be imported from a single location.

### Page Routing

Routing is handled by **React Router v6** (`createBrowserRouter`) defined in `frontend/router.tsx`. Pages are grouped into public and protected routes:

- **Public routes** — Home, Login, Register, Product, ProductCategory, Cart, Wishlist, ForgotPassword, ResetPassword, ConfirmEmail, CustomerService, TrackOrder, ReturnsExchanges, ShippingInfo, TermsAndConditions
- **Protected routes** — Account and Checkout are wrapped in a `ProtectedRoute` component that reads `customerId` from `AuthProvider`. If the customer is not authenticated, the Account page redirects silently to `/login`, while the Checkout page displays an informative message with Login and Register links before the customer can proceed.

### Folder Structure

The `src` directory is split into three layers to keep concerns separate as the site grew:

**`pages/`** — One folder per route. Each page is a thin container that imports and arranges modules. Pages do not contain their own business logic or UI detail.

**`modules/`** — Feature-level building blocks, each scoped to a single page concern. Modules own their own state, API calls, and layout. Examples:

| Module | Contents |
| --- | --- |
| `Login` | `LoginForms`, `RegisterForm`, `ContinueWithGoogle`, `ForgotPasswordForm`, `LogoSection` |
| `Checkout` | `PaymentDetails`, `ShippingDetails`, `CheckoutCart`, `CheckOutButtons` |
| `AccountDetails` | `CustomerDetails`, `PaymentDetails`, `ShippingDetails`, `PreviousPurchases`, `AccountStatus` |
| `Cart` | `CartItem`, `CartCalculation` |
| `Wishlist` | `WishlistItem`, `WishlistCalculation`, `AddAllToCart` |
| `Hero` | `ImageContainer`, `TextContainer`, `Gradient` |

**`components/`** — Fully reusable, page-agnostic UI pieces shared across the application:

| Component | Purpose |
| --- | --- |
| `Header` | Desktop and mobile navigation with responsive menu |
| `Footer` | Site-wide footer |
| `Authenticate` | User avatar dropdown — shows login link or sign-out menu depending on auth state |
| `ProtectedRoute` | Route guard — redirects or shows a message if the customer is not authenticated |
| `Button` | Shared button with consistent styling |
| `Input` | Shared form input with label and error state |
| `Modal` | Generic overlay modal |
| `Toggle` | Dark mode toggle switch |
| `Cart` / `Wishlist` | Icon badges shown in the header with live item counts |

## Backend

see - https://github.com/anthonymartin36/t-shirtstore-api/ (for hosting)

The backend is a **Rails 8.0.2** API application using **SQLite3** as the database, served by **Puma** and deployed via **Kamal**.

### Core Framework

**Rails 8** was chosen in API mode to serve JSON responses to the React frontend. Rails 8 ships with three Solid adapters — `solid_cache`, `solid_queue`, and `solid_cable` — which replace Redis for caching, background jobs, and Action Cable using the existing SQLite3 database. **Bootsnap** reduces boot time by caching Ruby and gem load paths. **Thruster** sits in front of Puma to handle HTTP asset caching and compression.

### Database — SQLite3

The application uses SQLite3 across all environments (development, test, and production). Rails 8's Solid adapters mean the production setup uses four separate SQLite3 databases: one for the main application, and one each for cache, queue, and cable.

### Cross-Origin Resource Sharing — rack-cors

The `rack-cors` gem configures which frontend origins are allowed to make requests to the API. In development this is `http://localhost:5173` (the Vite dev server). The allowed origins, exposed headers (`Authorization`, `Uid`), and permitted methods are all defined in `config/initializers/cors.rb`. Credentials are enabled so cookies (`guest_token`, `t-shirtstore_session`) are included with cross-origin requests.

### Environment Variables — envied and dotenv-rails

`dotenv-rails` loads `.env` files in development and test so that credentials are never hardcoded in source. `envied` complements this by declaring which environment variables are required at boot time — if a variable is missing the application refuses to start rather than failing silently at runtime. In production, variables are injected by Kamal via `.kamal/secrets`.

### Authentication — Devise

`devise` (~> 4.9) provides the full authentication foundation: secure password hashing via `bcrypt`, email confirmation, password reset by token, and the Warden strategy chain. The `Customer` model uses the `:database_authenticatable`, `:confirmable`, and `:recoverable` modules. Because the frontend is a separate SPA, the standard Devise session-cookie flow was replaced with JWT-based authentication. A custom `SessionsController` bypasses the Warden strategy chain entirely and authenticates the customer directly, issuing a JWT on success.

### JWT — devise-jwt and jwt

`devise-jwt` (~> 0.9.0) integrates Warden with JWT auth. It uses the **allowlist revocation strategy**: on every login a row is inserted into the `allowlisted_jwts` table containing the token's `jti` (unique identifier) and expiry. On every authenticated request the `jti` is validated against the table. On logout the row is deleted, permanently revoking the token server-side. The bare `jwt` gem handles low-level encoding and decoding. The signing secret is read from `ENV['RAILS_SECRET_KEY']`.

### Google OAuth — googleauth

The `googleauth` gem verifies Google `id_token` values sent from the frontend after the Auth0/Google OAuth flow completes in the browser. The backend verifies the token signature against Auth0's public JWKS endpoint, extracts the Google user's `sub` and `email` claims, and finds or creates the matching `Customer` record. This keeps the backend in control of customer identity without storing any OAuth access tokens.

### Developer Tooling

| Gem | Purpose |
| --- | --- |
| `mailcatcher` | Intercepts outgoing emails in development and displays them in the browser at `/mailcatcher` instead of sending them |


## User Stories 
A Customer can:

  <p>
* Be able to view a list of T-shirts on the home page.<br />
* Be able to be able to view a category of T-shirts. <br />
* Be able to view an individual T-shirt. <br />
  </p><p>
* Be able to track a non-logged in customer via Cookies or Session or hiden field. <br /> 
  </p><p>
* Be able to add an item to a Wishlist. <br />
* Be able to remove an item to a Wishlist. <br />
  </p><p>
* Be able to add an item to a Shopping Cart. <br />
* Be able to remove an item to a Shopping Cart. <br />
  </p><p>
* Be able to add an item from a Wishlist to a cart. <br />
* Be able to add an item to a Shopping Cart from a Wishlist. <br />
  </p><p>
* Be able to create an account. <br />
* Be able to be able to login an account. <br />  
* Be able to be able to logout an account. <br />  
  </p><p>  
* Be able to complete a purchase. <br />
* Be able to confirm the shipping of a purchase, via email. <br />
* I want the customer to be able to logout an account. <br />  
  </p><p>
* Be able to see Account Details <br /> 
* Be able to see Shipping Details. <br />
* Be able to see Partial Payment Details <br />
  </p><p>
* Mobile/Tablet/Destop view of the store.<br />
  </p>
<br />
</p>
</p>

## Database ERD

Tables: Customer, User, Product, Category, Image, Cart, Wishlist, Order, Order Item, Payment, Shipment, Allowlisted JWT, Password Reset Request, JWT Denylist, Newsletter Subscription

![ERD Image](http://raw.githubusercontent.com/anthonymartin36/t-shirtstore/refs/heads/main/frontend/public/t-shirtstoreERD.PNG)

<details>
<summary>DBML Source (paste into dbdiagram.io to regenerate)</summary>

```dbml
Table customers {
  id integer [pk]
  name varchar
  email varchar [unique]
  encrypted_password varchar
  address varchar
  phone_number varchar
  provider varchar
  uid varchar
  user_id integer
  confirmation_token varchar
  confirmed_at datetime
  confirmation_sent_at datetime
  unconfirmed_email varchar
  reset_password_token varchar
  reset_password_sent_at datetime
  remember_created_at datetime
  created_at datetime
  updated_at datetime
}

Table users {
  id integer [pk]
  guest_token varchar [unique, not null]
  cart_id integer
  wishlist_id integer
  created_at datetime
  updated_at datetime
}

Table products {
  id integer [pk]
  SKU varchar
  description text
  material text
  price decimal
  stock integer
  size varchar
  colour varchar
  category_id integer
  image_id integer
  created_at datetime
  updated_at datetime
}

Table categories {
  id integer [pk]
  name varchar
  created_at datetime
  updated_at datetime
}

Table images {
  id integer [pk]
  image_name varchar
  image_alt varchar
  image_url varchar
  created_at datetime
  updated_at datetime
}

Table carts {
  id integer [pk]
  quantity integer
  product_id integer
  user_id integer
  created_at datetime
  updated_at datetime
}

Table wishlists {
  id integer [pk]
  quantity integer
  product_id integer
  user_id integer
  created_at datetime
  updated_at datetime
}

Table orders {
  id integer [pk]
  customer_id integer
  shipment_id integer
  payment_id integer
  cost_price decimal
  tax decimal
  courier_cost decimal
  total decimal
  created_at datetime
  updated_at datetime
}

Table order_items {
  id integer [pk]
  quantity integer
  price decimal
  product_id integer
  order_id integer
  created_at datetime
  updated_at datetime
}

Table payments {
  id integer [pk]
  card_name varchar
  card_number varchar
  expiry_date varchar
  cvv varchar
  customer_id integer
  created_at datetime
  updated_at datetime
}

Table shipments {
  id integer [pk]
  full_name varchar
  address varchar
  city varchar
  postal_code varchar
  country varchar
  customer_id integer
  created_at datetime
  updated_at datetime
}

Table allowlisted_jwts {
  id integer [pk]
  customer_id integer [not null]
  jti varchar [unique, not null]
  aud varchar
  exp datetime [not null]
  remote_ip varchar
  os_data varchar
  browser_data varchar
  device_data varchar
  created_at datetime
  updated_at datetime
}

Table password_reset_requests {
  id integer [pk]
  customer_id integer [not null]
  requested_at datetime [not null]
  completed_at datetime
  ip_address varchar
  created_at datetime
  updated_at datetime
}

Table jwt_denylists {
  id integer [pk]
  jti varchar [unique, not null]
  exp datetime [not null]
}

Table newsletter_subscriptions {
  id integer [pk]
  email varchar [unique, not null]
  subscribed_at datetime [not null]
  created_at datetime
  updated_at datetime
}

// Customer <-> User (one-to-one)
Ref: customers.user_id - users.id

// JWT auth
Ref: allowlisted_jwts.customer_id > customers.id
Ref: password_reset_requests.customer_id > customers.id

// Products
Ref: products.category_id > categories.id
Ref: products.image_id > images.id

// Cart and Wishlist (scoped to user, works for guests and authenticated customers)
Ref: carts.user_id > users.id
Ref: carts.product_id > products.id
Ref: wishlists.user_id > users.id
Ref: wishlists.product_id > products.id
Ref: users.cart_id > carts.id
Ref: users.wishlist_id > wishlists.id

// Orders
Ref: orders.customer_id > customers.id
Ref: orders.payment_id > payments.id
Ref: orders.shipment_id > shipments.id
Ref: order_items.order_id > orders.id
Ref: order_items.product_id > products.id

// Payment and Shipment
Ref: payments.customer_id > customers.id
Ref: shipments.customer_id > customers.id
```

</details>

## API Calls

### Auth

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| POST | /api/v1/login | No | Email and password login | `{ customer: { id, email }, token }` and Authorization header |
| DELETE | /api/v1/logout | Yes - JWT | Email logout, revokes JWT | 204 No Content |
| POST | /api/v1/glogin | No | Google OAuth login or register | `{ customer: { id, email }, token }` and Authorization header |
| DELETE | /api/v1/glogout | Yes - JWT | Google logout, revokes JWT | 204 No Content |
| POST | /api/v1/register | No | Register a new customer | Customer object |
| POST | /api/v1/reset_password | No | Request a password reset email | 200 OK |
| PUT | /api/v1/reset_password | No | Set a new password via reset token | 200 OK |
| GET | /api/v1/confirmation | No | Confirm email address with token | Redirect |
| POST | /api/v1/confirmation | No | Resend confirmation email | 200 OK |

### Customer

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| GET | /api/v1/customers/me | Yes - JWT | Current customer profile | `{ id, name, email, address, phone_number, provider, member_since }` |
| GET | /api/v1/customers/payments | Yes - JWT | Most recent payment record | `[{ id, card_name, card_number, expiry_date, used_on }]` |
| GET | /api/v1/customers/shipments | Yes - JWT | Most recent shipment record | `[{ id, full_name, address, city, postal_code, country, shipped_on }]` |
| GET | /api/v1/customers/orders | Yes - JWT | All orders with line items | `[{ id, cost_price, tax, courier_cost, total, ordered_on, items[] }]` |

### Products

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| GET | /api/v1/products | No | Get all products | Array of product objects |
| GET | /api/v1/products/:id | No | Get a single product | Single product object |

### Categories

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| GET | /api/v1/categories | No | Get all categories | Array of category objects |
| GET | /api/v1/categories/:id | No | Get a single category | Single category object |

### Orders

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| POST | /api/v1/orders | Yes - JWT | Create an order from cart items | `{ message, order_id }` |
| GET | /api/v1/orders/latest | Yes - JWT | Get the latest order with full details | `{ id, cost_price, tax, courier_cost, total, payment, shipping, items[] }` |

### Cart

Cart works for both authenticated customers and anonymous guests via a guest_token cookie.

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| GET | /api/v1/carts | Guest | Get all cart items for the current user | Array of cart items with product and image |
| POST | /api/v1/carts | Guest | Add an item to the cart | Cart object |
| GET | /api/v1/carts/:id | Guest | Get a specific cart item | Cart object |
| PATCH | /api/v1/carts/:id | Guest | Update a cart item | Cart object |
| DELETE | /api/v1/carts/:id | Guest | Remove a cart item | 204 No Content |
| GET | /api/v1/carts/:id/quantity | Guest | Get the quantity for a cart item | `{ quantity }` |
| PATCH | /api/v1/carts/:id/update_quantity | Guest | Set a new quantity, 0 deletes the item | `{ quantity }` or `{ message: "Cart item deleted" }` |
| GET | /api/v1/carts/product/:product_id | Guest | Find a cart item by product | `{ cartid, quantity }` |

### Wishlist

Wishlist works for both authenticated customers and anonymous guests via a guest_token cookie.

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| GET | /api/v1/wishlists | Guest | Get all wishlist items for the current user | Array of wishlist items with product and image |
| POST | /api/v1/wishlists | Guest | Add an item to the wishlist | Wishlist object |
| GET | /api/v1/wishlists/:id | Guest | Get a specific wishlist item | Wishlist object |
| PATCH | /api/v1/wishlists/:id | Guest | Update a wishlist item | Wishlist object |
| DELETE | /api/v1/wishlists/:id | Guest | Remove a wishlist item | 204 No Content |
| GET | /api/v1/wishlists/:id/quantity | Guest | Get the quantity for a wishlist item | `{ quantity }` |
| PATCH | /api/v1/wishlists/:id/update_quantity | Guest | Set a new quantity, 0 deletes the item | `{ quantity }` or `{ message: "wishlist item deleted" }` |
| POST | /api/v1/wishlists/:id/cart | Guest | Move a wishlist item to the cart | `{ message }` |
| GET | /api/v1/wishlists/product/:product_id | Guest | Find a wishlist item by product | `{ wishlistid, quantity }` |

### Newsletter

| Method | Endpoint | Protected | Usage | Response |
| --- | --- | --- | --- | --- |
| POST | /api/v1/newsletter_subscriptions | No | Subscribe an email address | `{ message: "Subscribed." }` |




