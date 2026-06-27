--
-- PostgreSQL database dump
--

\restrict 4uhE6ccGRgSGugJmBhPNSapQ9blmXoRU0UpytuxFctAmbmq3nRESfW4HNj2tkxh

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: admin_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.admin_role AS ENUM (
    'super_admin',
    'operations_manager',
    'accountant',
    'customer_service',
    'system_monitor'
);


--
-- Name: agent_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.agent_status AS ENUM (
    'active',
    'suspended',
    'pending'
);


--
-- Name: cargo_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.cargo_type AS ENUM (
    'furniture',
    'commercial',
    'building_materials',
    'other'
);


--
-- Name: commission_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.commission_status AS ENUM (
    'pending',
    'collected',
    'reversed'
);


--
-- Name: location_kind; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.location_kind AS ENUM (
    'pickup',
    'dropoff',
    'current'
);


--
-- Name: notification_recipient; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.notification_recipient AS ENUM (
    'customer',
    'agent',
    'admin'
);


--
-- Name: notification_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.notification_type AS ENUM (
    'order',
    'payment',
    'agent',
    'system',
    'alert'
);


--
-- Name: order_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.order_status AS ENUM (
    'pending_driver',
    'driver_accepted',
    'price_pending',
    'payment_pending',
    'confirmed',
    'packed',
    'in_transit',
    'approaching',
    'arriving',
    'loaded',
    'on_the_way',
    'destination_reached',
    'delivered',
    'cancelled'
);


--
-- Name: order_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.order_type AS ENUM (
    'transport',
    'parcel'
);


--
-- Name: parcel_size; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.parcel_size AS ENUM (
    'documents',
    'small_carton',
    'medium_carton',
    'large_carton',
    'goods'
);


--
-- Name: payment_method; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_method AS ENUM (
    'jawali',
    'flooss',
    'mobile_money',
    'jeeb',
    'one_cash',
    'cash',
    'bank_light'
);


--
-- Name: payment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status AS ENUM (
    'paid',
    'pending',
    'under_review',
    'rejected'
);


--
-- Name: pickup_location; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.pickup_location AS ENUM (
    'hada_office',
    'manual'
);


--
-- Name: sender_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sender_type AS ENUM (
    'customer',
    'driver'
);


--
-- Name: user_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_status AS ENUM (
    'active',
    'suspended'
);


--
-- Name: vehicle_body_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.vehicle_body_type AS ENUM (
    'open',
    'closed'
);


--
-- Name: vehicle_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.vehicle_type AS ENUM (
    'trailer',
    'large_truck',
    'medium_truck',
    'pickup'
);


--
-- Name: wallet_owner_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.wallet_owner_type AS ENUM (
    'platform',
    'agent'
);


--
-- Name: wallet_txn_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.wallet_txn_type AS ENUM (
    'commission',
    'payout',
    'credit',
    'debit'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    admin_user_id uuid,
    user_name text NOT NULL,
    user_role public.admin_role NOT NULL,
    action text NOT NULL,
    details text NOT NULL,
    target text,
    ip text,
    device text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    username text NOT NULL,
    password_hash text NOT NULL,
    role public.admin_role NOT NULL,
    two_factor_enabled boolean DEFAULT false NOT NULL,
    status public.user_status DEFAULT 'active'::public.user_status NOT NULL,
    last_login timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: agents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.agents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    phone text NOT NULL,
    email text,
    password_hash text NOT NULL,
    governorate text NOT NULL,
    vehicle_type public.vehicle_type NOT NULL,
    vehicle_body_type public.vehicle_body_type,
    license_plate text,
    rating double precision DEFAULT 5 NOT NULL,
    trips_count integer DEFAULT 0 NOT NULL,
    total_earned integer DEFAULT 0 NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    status public.agent_status DEFAULT 'pending'::public.agent_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chat_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    sender_id uuid,
    sender_name text NOT NULL,
    sender_type public.sender_type NOT NULL,
    text text,
    image_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: commissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.commissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    rate double precision DEFAULT 0.065 NOT NULL,
    amount integer NOT NULL,
    status public.commission_status DEFAULT 'pending'::public.commission_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    phone text NOT NULL,
    email text,
    password_hash text NOT NULL,
    governorate text NOT NULL,
    orders_count integer DEFAULT 0 NOT NULL,
    total_spent integer DEFAULT 0 NOT NULL,
    status public.user_status DEFAULT 'active'::public.user_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    kind public.location_kind NOT NULL,
    label text,
    governorate text,
    address text,
    lat double precision,
    lng double precision,
    recorded_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    recipient_type public.notification_recipient NOT NULL,
    recipient_id uuid,
    order_id uuid,
    type public.notification_type DEFAULT 'order'::public.notification_type NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: order_bids; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_bids (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    agent_id uuid,
    driver_name text NOT NULL,
    region text NOT NULL,
    vehicle_type public.vehicle_type NOT NULL,
    price integer NOT NULL,
    estimated_hours integer NOT NULL,
    rating double precision DEFAULT 5 NOT NULL,
    trips_count integer DEFAULT 0 NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    accepted boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: order_timeline; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_timeline (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    status text NOT NULL,
    label text NOT NULL,
    completed boolean DEFAULT false NOT NULL,
    current boolean DEFAULT false NOT NULL,
    event_time timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tracking_code text NOT NULL,
    type public.order_type NOT NULL,
    from_governorate text NOT NULL,
    to_governorate text NOT NULL,
    status public.order_status DEFAULT 'pending_driver'::public.order_status NOT NULL,
    customer_id uuid NOT NULL,
    agent_id uuid,
    vehicle_type public.vehicle_type,
    vehicle_body_type public.vehicle_body_type,
    cargo_type public.cargo_type,
    cargo_description text,
    parcel_size public.parcel_size,
    pickup_location public.pickup_location,
    pickup_address text,
    weight double precision,
    distance_km double precision,
    price integer,
    commission integer,
    net_amount integer,
    quote_amount integer,
    quote_estimated_days integer,
    quote_note text,
    recipient_name text,
    recipient_phone text,
    is_verified_driver boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    status public.payment_status DEFAULT 'pending'::public.payment_status NOT NULL,
    method public.payment_method,
    transaction_id text,
    amount integer,
    commission integer,
    net_amount integer,
    receipt_url text,
    notes text,
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    wallet_id uuid NOT NULL,
    order_id uuid,
    type public.wallet_txn_type NOT NULL,
    amount integer NOT NULL,
    net_amount integer,
    method public.payment_method,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wallets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_type public.wallet_owner_type NOT NULL,
    agent_id uuid,
    balance integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_username_unique UNIQUE (username);


--
-- Name: agents agents_phone_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_phone_unique UNIQUE (phone);


--
-- Name: agents agents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_pkey PRIMARY KEY (id);


--
-- Name: chat_messages chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT chat_messages_pkey PRIMARY KEY (id);


--
-- Name: commissions commissions_order_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_order_id_unique UNIQUE (order_id);


--
-- Name: commissions commissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_pkey PRIMARY KEY (id);


--
-- Name: customers customers_phone_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_phone_unique UNIQUE (phone);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: order_bids order_bids_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_bids
    ADD CONSTRAINT order_bids_pkey PRIMARY KEY (id);


--
-- Name: order_timeline order_timeline_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_timeline
    ADD CONSTRAINT order_timeline_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: orders orders_tracking_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_tracking_code_unique UNIQUE (tracking_code);


--
-- Name: payments payments_order_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_unique UNIQUE (order_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- Name: activity_logs_admin_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX activity_logs_admin_idx ON public.activity_logs USING btree (admin_user_id);


--
-- Name: agents_governorate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX agents_governorate_idx ON public.agents USING btree (governorate);


--
-- Name: agents_phone_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX agents_phone_idx ON public.agents USING btree (phone);


--
-- Name: chat_messages_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX chat_messages_order_idx ON public.chat_messages USING btree (order_id);


--
-- Name: commissions_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX commissions_order_idx ON public.commissions USING btree (order_id);


--
-- Name: customers_phone_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX customers_phone_idx ON public.customers USING btree (phone);


--
-- Name: locations_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX locations_order_idx ON public.locations USING btree (order_id);


--
-- Name: notifications_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_order_idx ON public.notifications USING btree (order_id);


--
-- Name: notifications_recipient_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_recipient_idx ON public.notifications USING btree (recipient_type, recipient_id);


--
-- Name: order_bids_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_bids_order_idx ON public.order_bids USING btree (order_id);


--
-- Name: order_timeline_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_timeline_order_idx ON public.order_timeline USING btree (order_id);


--
-- Name: orders_agent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_agent_idx ON public.orders USING btree (agent_id);


--
-- Name: orders_customer_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_customer_idx ON public.orders USING btree (customer_id);


--
-- Name: orders_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_status_idx ON public.orders USING btree (status);


--
-- Name: orders_tracking_code_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_tracking_code_idx ON public.orders USING btree (tracking_code);


--
-- Name: payments_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_order_idx ON public.payments USING btree (order_id);


--
-- Name: payments_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_status_idx ON public.payments USING btree (status);


--
-- Name: wallet_txn_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX wallet_txn_order_idx ON public.wallet_transactions USING btree (order_id);


--
-- Name: wallet_txn_wallet_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX wallet_txn_wallet_idx ON public.wallet_transactions USING btree (wallet_id);


--
-- Name: wallets_agent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX wallets_agent_idx ON public.wallets USING btree (agent_id);


--
-- Name: activity_logs activity_logs_admin_user_id_admin_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_admin_user_id_admin_users_id_fk FOREIGN KEY (admin_user_id) REFERENCES public.admin_users(id) ON DELETE SET NULL;


--
-- Name: chat_messages chat_messages_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT chat_messages_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: commissions commissions_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: locations locations_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_bids order_bids_agent_id_agents_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_bids
    ADD CONSTRAINT order_bids_agent_id_agents_id_fk FOREIGN KEY (agent_id) REFERENCES public.agents(id) ON DELETE SET NULL;


--
-- Name: order_bids order_bids_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_bids
    ADD CONSTRAINT order_bids_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_timeline order_timeline_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_timeline
    ADD CONSTRAINT order_timeline_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: orders orders_agent_id_agents_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_agent_id_agents_id_fk FOREIGN KEY (agent_id) REFERENCES public.agents(id) ON DELETE SET NULL;


--
-- Name: orders orders_customer_id_customers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_customer_id_customers_id_fk FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE RESTRICT;


--
-- Name: payments payments_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions wallet_transactions_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE SET NULL;


--
-- Name: wallet_transactions wallet_transactions_wallet_id_wallets_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_wallet_id_wallets_id_fk FOREIGN KEY (wallet_id) REFERENCES public.wallets(id) ON DELETE CASCADE;


--
-- Name: wallets wallets_agent_id_agents_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_agent_id_agents_id_fk FOREIGN KEY (agent_id) REFERENCES public.agents(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 4uhE6ccGRgSGugJmBhPNSapQ9blmXoRU0UpytuxFctAmbmq3nRESfW4HNj2tkxh

