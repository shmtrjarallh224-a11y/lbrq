--
-- PostgreSQL database dump
--

\restrict kk2Oxr1l9mCbe3gCmBHhMLq1pzCKYwCl4WjuWb5usDzTsc8dAmZfoAC9Cz7aVZU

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
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activity_logs (id, admin_user_id, user_name, user_role, action, details, target, ip, device, created_at) FROM stdin;
177b951f-a0bb-4897-97d7-90ecc3bf6e2b	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00100	BR-2024-00100	192.168.1.10	حاسوب - Chrome	2026-06-27 21:31:29.648+00
69360dd4-4a4c-490f-a319-ce1a3c4e98ae	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00101	BR-2024-00101	192.168.1.11	جوال - Safari	2026-06-27 20:31:29.648+00
ca462264-65cc-447b-8001-f23d39ee78db	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00102	BR-2024-00102	192.168.1.12	حاسوب - Firefox	2026-06-27 19:31:29.648+00
bb5499a7-0602-43d1-8ea1-4957cb4816b5	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00103	BR-2024-00103	192.168.1.13	حاسوب - Chrome	2026-06-27 18:31:29.648+00
d7906ab3-82dd-4053-84eb-e1c73bb26de8	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00104	BR-2024-00104	192.168.1.14	جوال - Safari	2026-06-26 17:31:29.648+00
b2711320-fd3e-49d9-a50c-11d63f462304	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00105	BR-2024-00105	192.168.1.15	حاسوب - Firefox	2026-06-26 16:31:29.648+00
fada63d4-99d1-4251-9e4a-ec047663f22e	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00106	BR-2024-00106	192.168.1.16	حاسوب - Chrome	2026-06-26 15:31:29.648+00
9abdbc21-cfa8-4368-9e96-4d912ae4adf5	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00107	BR-2024-00107	192.168.1.17	جوال - Safari	2026-06-26 14:31:29.648+00
26139869-af21-4788-a615-0a38002c46dc	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00108	BR-2024-00108	192.168.1.18	حاسوب - Firefox	2026-06-25 13:31:29.648+00
e7185e74-5f8f-42ca-a2f1-d96249e7a0b2	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00109	BR-2024-00109	192.168.1.19	حاسوب - Chrome	2026-06-25 12:31:29.648+00
8759afc0-1dbb-417f-a3dc-36559ef1f2cc	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00110	BR-2024-00110	192.168.1.20	جوال - Safari	2026-06-25 11:31:29.648+00
00b45cee-159c-4568-a5ce-d18dd3f8c087	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00111	BR-2024-00111	192.168.1.21	حاسوب - Firefox	2026-06-25 10:31:29.648+00
1a57d7f8-6bef-4055-a63b-32cc4b38e1cc	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00112	BR-2024-00112	192.168.1.22	حاسوب - Chrome	2026-06-24 09:31:29.648+00
98de0eb9-4b8a-4aea-9de4-dc1dcde2b73d	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00113	BR-2024-00113	192.168.1.23	جوال - Safari	2026-06-24 08:31:29.648+00
88bcc0ce-b6bc-4059-a5a3-18208af4e817	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00114	BR-2024-00114	192.168.1.24	حاسوب - Firefox	2026-06-24 07:31:29.648+00
916df9e5-970d-4a21-9f13-8a99fb40963f	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00115	BR-2024-00115	192.168.1.25	حاسوب - Chrome	2026-06-24 06:31:29.648+00
05e727e5-211d-44e8-952d-cb67429ee5c3	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00116	BR-2024-00116	192.168.1.26	جوال - Safari	2026-06-23 05:31:29.648+00
9e03e07e-de64-4740-ae7b-0f8ececb629b	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00117	BR-2024-00117	192.168.1.27	حاسوب - Firefox	2026-06-23 04:31:29.648+00
bafa6ea2-2f34-4282-83ff-ee60281195b5	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00118	BR-2024-00118	192.168.1.28	حاسوب - Chrome	2026-06-23 03:31:29.648+00
2a5dfce6-6bce-4520-a957-7031595ac87e	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00119	BR-2024-00119	192.168.1.29	جوال - Safari	2026-06-23 02:31:29.648+00
62c61686-2f5f-4101-87b5-2ab0f0d5ed04	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00120	BR-2024-00120	192.168.1.30	حاسوب - Firefox	2026-06-22 01:31:29.648+00
fdc1ec32-0d14-4ed8-8426-7e60aad7c738	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00121	BR-2024-00121	192.168.1.31	حاسوب - Chrome	2026-06-22 00:31:29.648+00
6190de34-e477-4a6c-94ec-20c20e54f4ee	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00122	BR-2024-00122	192.168.1.32	جوال - Safari	2026-06-21 23:31:29.648+00
b01ce95d-9fa3-4f9d-826d-80c35032178a	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00123	BR-2024-00123	192.168.1.33	حاسوب - Firefox	2026-06-21 22:31:29.648+00
60250338-3d4c-4586-911b-47129b1521cd	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00124	BR-2024-00124	192.168.1.34	حاسوب - Chrome	2026-06-21 21:31:29.648+00
6f2bba6c-1972-41d9-bdff-eeab613a8d07	2a896489-f476-4c49-9032-664ece43ead3	المدير العام	super_admin	login	login — BR-2024-00125	BR-2024-00125	192.168.1.35	جوال - Safari	2026-06-21 20:31:29.648+00
3ed1e652-0973-4566-b1b0-9dd873e67dfd	791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	operations_manager	order_edit	order_edit — BR-2024-00126	BR-2024-00126	192.168.1.36	حاسوب - Firefox	2026-06-21 19:31:29.648+00
d9d6ea36-a7dc-4d84-bf6f-47515972e333	13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant	agent_verify	agent_verify — BR-2024-00127	BR-2024-00127	192.168.1.37	حاسوب - Chrome	2026-06-21 18:31:29.648+00
25d5a80c-9aa7-44c6-ba80-5640bee9416c	a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	customer_service	payment_confirm	payment_confirm — BR-2024-00128	BR-2024-00128	192.168.1.38	جوال - Safari	2026-06-20 17:31:29.648+00
b53a2b48-0a1f-4156-9ab1-cc703f1c3616	1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	system_monitor	logout	logout — BR-2024-00129	BR-2024-00129	192.168.1.39	حاسوب - Firefox	2026-06-20 16:31:29.648+00
\.


--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_users (id, name, email, username, password_hash, role, two_factor_enabled, status, last_login, created_at) FROM stdin;
2a896489-f476-4c49-9032-664ece43ead3	المدير العام	admin@albarq.ye	admin	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	super_admin	t	active	2026-06-27 19:31:28.643+00	2026-06-27 21:31:28.651495+00
791fa39c-1afd-4315-8e1c-cb9b1a082bb0	مدير العمليات	ops@albarq.ye	operations	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	operations_manager	f	active	2026-06-27 16:31:28.643+00	2026-06-27 21:31:28.651495+00
13da3da2-cc35-40d9-8342-21f5c73c3dba	المحاسب	accountant@albarq.ye	accountant	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	accountant	t	active	2026-06-26 18:31:28.643+00	2026-06-27 21:31:28.651495+00
a5e0b3ec-ea4d-411b-8cf7-7b027f9c7fdd	خدمة العملاء	support@albarq.ye	support	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	customer_service	f	active	2026-06-27 13:31:28.643+00	2026-06-27 21:31:28.651495+00
1e8d896e-6af9-422e-91ab-23b3a5fc92d5	مراقب النظام	monitor@albarq.ye	monitor	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	system_monitor	f	active	2026-06-25 21:31:28.643+00	2026-06-27 21:31:28.651495+00
\.


--
-- Data for Name: agents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.agents (id, name, phone, email, password_hash, governorate, vehicle_type, vehicle_body_type, license_plate, rating, trips_count, total_earned, verified, status, created_at, updated_at) FROM stdin;
a577b0c0-3663-4b81-8609-cdb5eaee92d7	أحمد علي الشرجبي	775333444	agent1@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	أمانة العاصمة	trailer	open	أ ب 1000	4.4	73	316468	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
6416c8eb-3dc9-4667-b043-ff97ddb5e457	محمد حسين القيسي	775555666	agent2@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صنعاء	large_truck	closed	ؤ ة 1111	4.8	120	602965	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
3221b11c-540c-42a3-91b7-ba388e2011c4	عمر عبدالله الحمدي	773777888	agent3@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	عدن	medium_truck	open	إ ت 1222	4.4	70	313108	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	خالد محمد المقطري	773999000	agent4@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	تعز	pickup	closed	ئ ث 1333	4.5	59	522740	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
1450001c-ef41-4838-856d-46a66aaafdaf	عبدالله أحمد الزبيدي	771000111	agent5@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	حضرموت	trailer	open	ا ج 1444	4.3	134	448888	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
0000d1ac-46ea-4d18-8b5e-854d04a8f797	يوسف علي العمري	771222333	agent6@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	الحديدة	large_truck	closed	ب ح 1555	4.5	70	251357	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
64b576d4-9eed-4bac-b5ba-b3441cd8a534	إبراهيم حسن السياغي	770444555	agent7@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	إب	medium_truck	open	ة خ 1666	4.4	83	411838	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
8427c3cb-8ea4-4167-a713-48b82536027a	طارق محمود الأهنومي	770666777	agent8@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	ذمار	pickup	closed	ت د 1777	4.4	129	375636	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
630fd975-b87a-42fc-9365-f65d86365f54	سالم عبدالعزيز العمودي	779888999	agent9@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	حجة	trailer	open	ث ذ 1888	4.7	101	111007	t	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
c92bc812-acc4-4125-9bc1-6e38a623859b	ناصر علي العريقي	778001122	agent10@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	المهرة	large_truck	closed	ج ر 1999	4.4	187	91327	f	active	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
bd611816-85ee-47d4-969e-4ba7e62b2dda	فيصل حمود القحطاني	777223344	agent11@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	شبوة	medium_truck	open	ح ز 2110	4.2	35	440538	f	pending	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
37ff8e7b-252e-46c7-82b6-9f57dd01ec58	وليد عمر السنباني	776445566	agent12@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	مأرب	pickup	closed	خ س 2221	4.5	67	174182	f	suspended	2026-06-27 21:31:28.670273+00	2026-06-27 21:31:28.670273+00
\.


--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chat_messages (id, order_id, sender_id, sender_name, sender_type, text, image_uri, created_at) FROM stdin;
e67dd509-bcd5-4806-be97-57bf2aece417	5ccded14-fb82-4927-9032-320be5450ab3	ce707c70-c146-4f18-a5d4-07d54aea57b1	يوسف علي العمري	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-06-22 18:31:28.808+00
1ebdc734-451b-4388-b9b2-769b9e61093d	5ccded14-fb82-4927-9032-320be5450ab3	0000d1ac-46ea-4d18-8b5e-854d04a8f797	يوسف علي العمري	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-06-22 19:31:28.808+00
6f3df781-6804-4c5b-a44f-c24233122a15	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	محمد حسين القيسي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-06-12 18:31:28.986+00
f2e8eb50-28cd-42d4-b922-8c739300eefa	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	خالد محمد المقطري	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-06-12 19:31:28.986+00
91a1a32b-c19b-41a9-90e0-a80b636c15cc	353db9cc-b002-4c6e-bc7d-8976b378bec6	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	إبراهيم حسن السياغي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-06-07 18:31:29.119+00
12b7e748-f9b9-4f72-bf36-722a4874372c	353db9cc-b002-4c6e-bc7d-8976b378bec6	630fd975-b87a-42fc-9365-f65d86365f54	سالم عبدالعزيز العمودي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-06-07 19:31:29.119+00
10ed1f56-fe4a-4a3a-81a8-16c4f5e20ac2	03064c75-2a97-40d4-9c81-d7d934627e23	2c80b043-875f-4e0c-89ae-a57bd1d6df07	وليد عمر السنباني	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-06-02 18:31:29.191+00
d58b529a-f121-4c23-b0a0-578b3f7d5f1b	03064c75-2a97-40d4-9c81-d7d934627e23	6416c8eb-3dc9-4667-b043-ff97ddb5e457	محمد حسين القيسي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-06-02 19:31:29.191+00
a8df76e9-5e4d-410f-b6de-1afa90b90049	3948cc5a-1d66-4051-a709-dc4c70ccd70b	b26d7b32-4349-4b4c-b4d0-293b5d36350b	عمر عبدالله الحمدي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-05-28 18:31:29.293+00
77582ba2-677a-41ea-b7ed-54e5c82dafd9	3948cc5a-1d66-4051-a709-dc4c70ccd70b	64b576d4-9eed-4bac-b5ba-b3441cd8a534	إبراهيم حسن السياغي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-05-28 19:31:29.293+00
e4d5a979-7d54-49eb-b589-e88970f45dc6	e772a749-c553-4569-b2f9-7f3cfa2604d2	66e2c149-ff81-4253-b657-045f6e4237bf	طارق محمود الأهنومي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-05-23 18:31:29.365+00
24aa2c6e-f89f-4e7c-ac18-0fe37e467cc1	e772a749-c553-4569-b2f9-7f3cfa2604d2	37ff8e7b-252e-46c7-82b6-9f57dd01ec58	وليد عمر السنباني	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-05-23 19:31:29.365+00
86ec2273-1692-4c1d-b9bd-861179a8d3d4	fe691ec6-e048-4176-beda-2ae477c4241d	54069187-ee9b-4a64-8d41-21ceec0821fc	منير عبده العواضي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-05-18 18:31:29.456+00
f8a8231d-37e5-40c0-8756-2d88df0e29fd	fe691ec6-e048-4176-beda-2ae477c4241d	1450001c-ef41-4838-856d-46a66aaafdaf	عبدالله أحمد الزبيدي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-05-18 19:31:29.456+00
d0644e06-d591-4c13-9bde-cdf949dfae16	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	a45438b7-1346-4cee-b8d6-e73eb569c0a2	خالد محمد المقطري	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-05-13 18:31:29.526+00
c9633786-73cc-4820-8744-49ad25737812	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	c92bc812-acc4-4125-9bc1-6e38a623859b	ناصر علي العريقي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-05-13 19:31:29.526+00
3f13d591-8be7-4e42-aa8c-39a874477515	804bbe6b-774b-4a61-9e01-8878d03fe0aa	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	سالم عبدالعزيز العمودي	customer	السلام عليكم، متى تتوقع الوصول؟	\N	2026-05-08 18:31:29.615+00
87d6ee90-4a8b-4aeb-9a09-86c8af16805c	804bbe6b-774b-4a61-9e01-8878d03fe0aa	3221b11c-540c-42a3-91b7-ba388e2011c4	عمر عبدالله الحمدي	driver	وعليكم السلام، خلال ساعتين إن شاء الله	\N	2026-05-08 19:31:29.615+00
\.


--
-- Data for Name: commissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.commissions (id, order_id, rate, amount, status, created_at) FROM stdin;
4f2167d1-7d76-4159-8dd7-ed3ced828971	5f362125-8f56-478c-8a83-66c8876bfb09	0.065	1028	pending	2026-06-27 21:31:28.740214+00
9df05e25-9f50-450c-8e5e-992c175b77a3	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	0.065	489	pending	2026-06-27 21:31:28.75939+00
d707922d-3c28-4c4d-9838-74c7bccee654	e8d78110-18b1-4fa1-819e-22754d843206	0.065	847	collected	2026-06-27 21:31:28.777849+00
1d55861b-f81b-4043-801c-755f5382aa48	5ccded14-fb82-4927-9032-320be5450ab3	0.065	514	pending	2026-06-27 21:31:28.804427+00
dfb5c18d-0838-4782-980c-6e72e511fe72	e67ad9de-eb6c-4a51-92be-aaa08f849894	0.065	838	pending	2026-06-27 21:31:28.82853+00
5e4727d9-cdee-4978-a5e2-88b0a74e1960	71c0dfb7-961b-4538-ad5a-91e38666d2db	0.065	969	collected	2026-06-27 21:31:28.847032+00
5dede2f6-b5b4-41ed-aea7-7d366507b888	d7e9d04b-b537-4a1c-afea-e9e433d75075	0.065	916	collected	2026-06-27 21:31:28.870675+00
354c671b-d3a2-4877-b4fd-d07ea6429175	fb0673bb-be39-42d9-9c9a-5b09af2406fd	0.065	948	collected	2026-06-27 21:31:28.892612+00
16d8d509-d5bf-47f3-b976-2e72a0ff4a8c	e364df7f-0ded-4e73-8c6f-bf087c1297d1	0.065	418	pending	2026-06-27 21:31:28.942776+00
ea72a164-ebc0-48fa-ba40-bfc13d472f03	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	0.065	703	pending	2026-06-27 21:31:28.965667+00
d18ac926-cc96-4a24-a386-8a632c49d085	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	0.065	268	pending	2026-06-27 21:31:28.983495+00
41e7ec03-b48b-4435-9d32-2f2fb1096aac	47581c1a-11ca-41c6-b09b-b63243cf3147	0.065	274	collected	2026-06-27 21:31:29.010608+00
90c7e236-701d-4669-bb95-d009f0c9f2d4	12fdb337-149d-457e-8686-5fcca3991d64	0.065	235	collected	2026-06-27 21:31:29.030906+00
0f35a2bd-8361-4478-be24-29708a02280c	a7838df3-1844-4456-aa8a-259b49c7b732	0.065	279	collected	2026-06-27 21:31:29.056125+00
5b82b5f5-85b7-4b0b-a617-df170b7581e9	3f87ca2a-cee4-495b-84ee-d3392620b6ad	0.065	1099	collected	2026-06-27 21:31:29.079091+00
37818e97-dd7f-47e8-a707-055b2e3a7c19	353db9cc-b002-4c6e-bc7d-8976b378bec6	0.065	239	collected	2026-06-27 21:31:29.110969+00
64ce523e-fac7-4d8c-833c-6fe9d9aeeedc	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	0.065	1009	pending	2026-06-27 21:31:29.173514+00
1ce99eb5-5144-4bb0-8c49-06c04317ae1f	03064c75-2a97-40d4-9c81-d7d934627e23	0.065	230	pending	2026-06-27 21:31:29.189005+00
a3d9487f-78cb-40b9-801d-afbb7cf4da64	d835577d-b74f-44d3-a1ea-a3da2e915d16	0.065	596	pending	2026-06-27 21:31:29.210652+00
b54569c8-ab75-4df5-ac29-2c7ff7908db4	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	0.065	265	pending	2026-06-27 21:31:29.228234+00
1f14ed1d-9c49-458f-9a5e-50421d3eace3	0593469e-ea75-49df-9904-7ee0099a78c2	0.065	600	collected	2026-06-27 21:31:29.24442+00
4a3e0df9-b04e-4c0c-a3e8-0ff81d70d16f	9a1133f0-fa50-4f62-8d56-b91a157da1b4	0.065	333	collected	2026-06-27 21:31:29.267213+00
6cd98a5c-f170-4c59-8ddd-07c93462493b	3948cc5a-1d66-4051-a709-dc4c70ccd70b	0.065	599	collected	2026-06-27 21:31:29.286867+00
c7c284d8-f33e-4958-8b97-bfa1e2ef3a9c	f22995f3-8822-4cd5-9084-90e155f03a7e	0.065	937	collected	2026-06-27 21:31:29.309961+00
ece34230-f4b7-401d-b891-ae7709b65b52	e772a749-c553-4569-b2f9-7f3cfa2604d2	0.065	800	pending	2026-06-27 21:31:29.363195+00
093b244f-f6a6-49e3-80ce-afb263b47a63	ac0e587e-e1e3-44e3-ad2e-b60483723688	0.065	431	pending	2026-06-27 21:31:29.381735+00
23ffb1dc-04e7-46f8-a685-8bbe9bf81250	a4e32796-ee4d-49d3-a906-89533ff28b8d	0.065	743	collected	2026-06-27 21:31:29.397137+00
d12dadff-7fc6-448d-9340-782206ea7080	7019df41-15a5-48e2-9b0e-4e14f136e0d1	0.065	1035	pending	2026-06-27 21:31:29.418068+00
0575ce13-ddec-452a-b988-14abce202ff7	54b7808e-19cd-49e7-b780-7de5059a37bb	0.065	164	pending	2026-06-27 21:31:29.433239+00
b2aa8bad-2812-477e-8551-ed814df5a2ab	fe691ec6-e048-4176-beda-2ae477c4241d	0.065	564	collected	2026-06-27 21:31:29.449817+00
c00b24e4-9032-423c-bbae-4605cac5e438	3e063702-4820-42c0-b26e-ed4e698d6014	0.065	181	collected	2026-06-27 21:31:29.471916+00
9aed9c35-3db4-4375-8b14-d394952896bb	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	0.065	1057	collected	2026-06-27 21:31:29.492139+00
e73f27d3-30f6-4b8c-bc81-47d3ad2a0986	a3e6745c-e533-47dc-8941-f577223b0970	0.065	254	pending	2026-06-27 21:31:29.54227+00
5a6072a0-d55a-48c1-972e-6ba67cd451ac	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	0.065	773	pending	2026-06-27 21:31:29.556347+00
d01f86c8-63a9-467d-92fe-3095246002f7	63c96eb0-3c54-4d6b-a809-e3eff14028f6	0.065	150	pending	2026-06-27 21:31:29.571113+00
5e0994fa-4ea5-47d7-9987-6baad39e44fb	47ee6492-0323-4370-a2ce-87f2ab949376	0.065	390	collected	2026-06-27 21:31:29.585621+00
1f49c2cf-57f8-40bf-ab5e-33a6bd8622e7	804bbe6b-774b-4a61-9e01-8878d03fe0aa	0.065	755	collected	2026-06-27 21:31:29.608633+00
755a5b96-ac30-468f-8043-149a4fa490f8	150b9e3d-77a8-4ded-92a7-d726e0894f10	0.065	968	collected	2026-06-27 21:31:29.63117+00
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customers (id, name, phone, email, password_hash, governorate, orders_count, total_spent, status, created_at, updated_at) FROM stdin;
d11e300d-ad04-4505-8c93-08814db29210	أحمد علي الشرجبي	777123456	customer1@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صنعاء	2	77449	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
7c6cfef8-cdd4-4b84-ad5c-e7799d567638	محمد حسين القيسي	777234567	customer2@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	حجة	7	14118	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
b26d7b32-4349-4b4c-b4d0-293b5d36350b	عمر عبدالله الحمدي	777345678	customer3@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صنعاء	9	69905	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
a45438b7-1346-4cee-b8d6-e73eb569c0a2	خالد محمد المقطري	777456789	customer4@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صعدة	7	19245	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
fd17baec-b070-4e07-9a56-60660c72c9ef	عبدالله أحمد الزبيدي	777567890	customer5@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	ريمة	3	66400	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
ce707c70-c146-4f18-a5d4-07d54aea57b1	يوسف علي العمري	775111222	customer6@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صنعاء	12	36496	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
5b9002e4-96f6-4caf-bc12-2d3e97c06be0	إبراهيم حسن السياغي	775333444	customer7@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	الجوف	1	42308	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
66e2c149-ff81-4253-b657-045f6e4237bf	طارق محمود الأهنومي	775555666	customer8@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	صعدة	8	40615	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
57e6a87e-01d9-4140-bf1d-1be4f66a7d08	سالم عبدالعزيز العمودي	773777888	customer9@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	الحديدة	5	10631	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	ناصر علي العريقي	773999000	customer10@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	شبوة	2	14529	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
546d891d-6dd5-4e2f-b43e-84a62eb846bc	فيصل حمود القحطاني	771000111	customer11@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	المحويت	10	19445	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
2c80b043-875f-4e0c-89ae-a57bd1d6df07	وليد عمر السنباني	771222333	customer12@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	الحديدة	5	59385	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
54069187-ee9b-4a64-8d41-21ceec0821fc	منير عبده العواضي	770444555	customer13@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	تعز	10	62831	active	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	صالح محمد العيسائي	770666777	customer14@albarq.ye	$2a$10$b6VKSE/JW8KNmDsjV8Uti.P/BT2DbhmnimpPtlhs9AJTkgoQDbUaO	ريمة	9	68967	suspended	2026-06-27 21:31:28.661503+00	2026-06-27 21:31:28.661503+00
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.locations (id, order_id, kind, label, governorate, address, lat, lng, recorded_at) FROM stdin;
ce360f89-9144-4da3-a745-c6a196cd437b	30ff5962-bb84-4728-9b78-1a7592f2c172	pickup	نقطة الانطلاق	أمانة العاصمة	\N	\N	\N	2026-06-27 21:31:28.692324+00
2e0ac333-24e6-4c75-9aa9-69f60602b09c	30ff5962-bb84-4728-9b78-1a7592f2c172	dropoff	الوجهة	الحديدة	\N	\N	\N	2026-06-27 21:31:28.692324+00
ac87df69-9bfc-4adb-977d-46e849d123ce	2d27f7e3-c04d-4982-8c72-e14209ab8132	pickup	نقطة الانطلاق	صنعاء	\N	\N	\N	2026-06-27 21:31:28.714944+00
a902dc95-b510-4ffa-afaa-a4749f99638d	2d27f7e3-c04d-4982-8c72-e14209ab8132	dropoff	الوجهة	إب	\N	\N	\N	2026-06-27 21:31:28.714944+00
d0d3cbc6-f3d2-4daf-9d09-7d05345dff75	5f362125-8f56-478c-8a83-66c8876bfb09	pickup	نقطة الانطلاق	عدن	\N	\N	\N	2026-06-27 21:31:28.730168+00
4ea978d4-65a8-47de-88ab-3db6446a8abf	5f362125-8f56-478c-8a83-66c8876bfb09	dropoff	الوجهة	ذمار	\N	\N	\N	2026-06-27 21:31:28.730168+00
87e1a657-371e-44c7-8842-f002e5bf934c	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	pickup	نقطة الانطلاق	تعز	\N	\N	\N	2026-06-27 21:31:28.751424+00
f4798e35-acaa-416b-9968-19ee9ea8836f	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	dropoff	الوجهة	حجة	\N	\N	\N	2026-06-27 21:31:28.751424+00
ba2389fb-34cc-44ef-bd5e-a5d59c85a786	e8d78110-18b1-4fa1-819e-22754d843206	pickup	نقطة الانطلاق	حضرموت	\N	\N	\N	2026-06-27 21:31:28.768938+00
6834b0e7-82d2-499f-92ae-d277e92bc3bf	e8d78110-18b1-4fa1-819e-22754d843206	dropoff	الوجهة	المهرة	\N	\N	\N	2026-06-27 21:31:28.768938+00
cfa51a97-6e8b-4afc-8aab-6dbc52d9d1e8	5ccded14-fb82-4927-9032-320be5450ab3	pickup	نقطة الانطلاق	الحديدة	\N	\N	\N	2026-06-27 21:31:28.793707+00
5b017587-6e53-447a-80ee-00acec830c0a	5ccded14-fb82-4927-9032-320be5450ab3	dropoff	الوجهة	شبوة	\N	\N	\N	2026-06-27 21:31:28.793707+00
92c07e95-5063-42d9-b04b-f92464ce0947	e67ad9de-eb6c-4a51-92be-aaa08f849894	pickup	نقطة الانطلاق	إب	\N	\N	\N	2026-06-27 21:31:28.820314+00
94760a23-2bbc-41f5-a8c5-37e04db5c441	e67ad9de-eb6c-4a51-92be-aaa08f849894	dropoff	الوجهة	مأرب	\N	\N	\N	2026-06-27 21:31:28.820314+00
e7bf888f-5786-43ed-aa45-c36809588c17	71c0dfb7-961b-4538-ad5a-91e38666d2db	pickup	نقطة الانطلاق	ذمار	\N	\N	\N	2026-06-27 21:31:28.838317+00
4a7026cf-e62b-4e70-b875-6031c5b48033	71c0dfb7-961b-4538-ad5a-91e38666d2db	dropoff	الوجهة	الجوف	\N	\N	\N	2026-06-27 21:31:28.838317+00
633ad5f7-dbcd-4c33-a238-88a1e786c2a7	d7e9d04b-b537-4a1c-afea-e9e433d75075	pickup	نقطة الانطلاق	حجة	\N	\N	\N	2026-06-27 21:31:28.862281+00
c929ef18-f589-466e-bfce-01cace7d6745	d7e9d04b-b537-4a1c-afea-e9e433d75075	dropoff	الوجهة	لحج	\N	\N	\N	2026-06-27 21:31:28.862281+00
3e7559b2-ffea-4a38-b428-517b052fa027	fb0673bb-be39-42d9-9c9a-5b09af2406fd	pickup	نقطة الانطلاق	المهرة	\N	\N	\N	2026-06-27 21:31:28.883499+00
252edb1a-6039-4dea-b2b9-21ebd0253a84	fb0673bb-be39-42d9-9c9a-5b09af2406fd	dropoff	الوجهة	أبين	\N	\N	\N	2026-06-27 21:31:28.883499+00
8f132244-ec04-4425-bd23-8ec0f6beaff5	86f8e194-7e7d-4a57-ba3d-208da353da26	pickup	نقطة الانطلاق	شبوة	\N	\N	\N	2026-06-27 21:31:28.905089+00
d34384d4-2e49-42f8-a79e-91a0aff60ef9	86f8e194-7e7d-4a57-ba3d-208da353da26	dropoff	الوجهة	البيضاء	\N	\N	\N	2026-06-27 21:31:28.905089+00
c17fae05-cc31-45bf-971b-3b0d952ab950	9df9a295-4684-49ff-b304-967c7f6b284f	pickup	نقطة الانطلاق	مأرب	\N	\N	\N	2026-06-27 21:31:28.913206+00
2f068e96-d198-43e7-8728-e9e9945dc675	9df9a295-4684-49ff-b304-967c7f6b284f	dropoff	الوجهة	الضالع	\N	\N	\N	2026-06-27 21:31:28.913206+00
718a070f-e5d8-48b1-98a6-736c345130b6	eb807837-7e7d-4bfb-87d1-3841e002e14b	pickup	نقطة الانطلاق	الجوف	\N	\N	\N	2026-06-27 21:31:28.923682+00
9355deee-7592-41d1-a3da-edfb14c70385	eb807837-7e7d-4bfb-87d1-3841e002e14b	dropoff	الوجهة	ريمة	\N	\N	\N	2026-06-27 21:31:28.923682+00
9189161e-f618-4bbf-aaa0-110c4cb67af8	e364df7f-0ded-4e73-8c6f-bf087c1297d1	pickup	نقطة الانطلاق	لحج	\N	\N	\N	2026-06-27 21:31:28.935306+00
ff6151ce-abc6-4f45-ae55-1b7e5abeebdd	e364df7f-0ded-4e73-8c6f-bf087c1297d1	dropoff	الوجهة	المحويت	\N	\N	\N	2026-06-27 21:31:28.935306+00
0500f460-12de-45a7-b290-7264243a5c7b	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	pickup	نقطة الانطلاق	أبين	\N	\N	\N	2026-06-27 21:31:28.952872+00
68dc8764-dc09-4102-99c2-ae4bdeeca836	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	dropoff	الوجهة	عمران	\N	\N	\N	2026-06-27 21:31:28.952872+00
94f79b34-102f-46bd-9e7e-84ca40d002fe	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	pickup	نقطة الانطلاق	البيضاء	\N	\N	\N	2026-06-27 21:31:28.975095+00
8234e866-217b-49c7-9e4f-2c01c632e877	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	dropoff	الوجهة	صعدة	\N	\N	\N	2026-06-27 21:31:28.975095+00
abb39da6-5851-4f1e-9685-bcd2ca7fa247	47581c1a-11ca-41c6-b09b-b63243cf3147	pickup	نقطة الانطلاق	الضالع	\N	\N	\N	2026-06-27 21:31:29.001736+00
d37e64fa-c2c3-46f6-8323-d6707f40cb7a	47581c1a-11ca-41c6-b09b-b63243cf3147	dropoff	الوجهة	أمانة العاصمة	\N	\N	\N	2026-06-27 21:31:29.001736+00
6e743b2c-000a-486f-8a07-c9f3f83b49a6	12fdb337-149d-457e-8686-5fcca3991d64	pickup	نقطة الانطلاق	ريمة	\N	\N	\N	2026-06-27 21:31:29.024181+00
d58428cf-4d9b-4665-8e40-7d65ea8a0eeb	12fdb337-149d-457e-8686-5fcca3991d64	dropoff	الوجهة	صنعاء	\N	\N	\N	2026-06-27 21:31:29.024181+00
ef3c2367-ca33-44c4-bea6-671789ff256e	a7838df3-1844-4456-aa8a-259b49c7b732	pickup	نقطة الانطلاق	المحويت	\N	\N	\N	2026-06-27 21:31:29.044541+00
2c2b57df-9663-4fb4-8a2c-f71cccfca2a3	a7838df3-1844-4456-aa8a-259b49c7b732	dropoff	الوجهة	عدن	\N	\N	\N	2026-06-27 21:31:29.044541+00
26f86eb6-ddf8-4403-9236-d062485762d0	3f87ca2a-cee4-495b-84ee-d3392620b6ad	pickup	نقطة الانطلاق	عمران	\N	\N	\N	2026-06-27 21:31:29.070659+00
f80d4e60-3d93-4f83-8938-da9e58e01595	3f87ca2a-cee4-495b-84ee-d3392620b6ad	dropoff	الوجهة	تعز	\N	\N	\N	2026-06-27 21:31:29.070659+00
905d364e-949a-4934-a50b-3bc082def990	353db9cc-b002-4c6e-bc7d-8976b378bec6	pickup	نقطة الانطلاق	صعدة	\N	\N	\N	2026-06-27 21:31:29.102494+00
ac73722a-25ff-4483-a5c8-0c1fc5f962fc	353db9cc-b002-4c6e-bc7d-8976b378bec6	dropoff	الوجهة	حضرموت	\N	\N	\N	2026-06-27 21:31:29.102494+00
b936cdde-9619-4789-9a5b-b0812a1231b8	c2f226fe-ee6f-43b1-89e4-d149ed44e9e5	pickup	نقطة الانطلاق	أمانة العاصمة	\N	\N	\N	2026-06-27 21:31:29.127428+00
ebe40546-bc92-4c3f-aa67-5d5a8677b0be	c2f226fe-ee6f-43b1-89e4-d149ed44e9e5	dropoff	الوجهة	الحديدة	\N	\N	\N	2026-06-27 21:31:29.127428+00
ab2f4a85-2ca9-4163-a820-42b0aafb2bd9	57b45dd0-841c-45db-b88e-6dc5479a759a	pickup	نقطة الانطلاق	صنعاء	\N	\N	\N	2026-06-27 21:31:29.135766+00
eb15379e-2a32-4128-a7b8-44de1c2d7693	57b45dd0-841c-45db-b88e-6dc5479a759a	dropoff	الوجهة	إب	\N	\N	\N	2026-06-27 21:31:29.135766+00
575adb06-7d18-4c25-b07b-20d44cd2e335	9d56cc4f-663b-4658-91a8-139bf206e010	pickup	نقطة الانطلاق	عدن	\N	\N	\N	2026-06-27 21:31:29.151671+00
d75fd469-aa1e-4127-9694-7958d76bdeef	9d56cc4f-663b-4658-91a8-139bf206e010	dropoff	الوجهة	ذمار	\N	\N	\N	2026-06-27 21:31:29.151671+00
083b39dd-3350-4a98-be43-dd41c4424e56	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	pickup	نقطة الانطلاق	تعز	\N	\N	\N	2026-06-27 21:31:29.165696+00
5427ec65-c56e-45f0-b318-d8678a51d5f8	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	dropoff	الوجهة	حجة	\N	\N	\N	2026-06-27 21:31:29.165696+00
72c8dbc8-7d94-41ec-9b48-690fbb81a9be	03064c75-2a97-40d4-9c81-d7d934627e23	pickup	نقطة الانطلاق	حضرموت	\N	\N	\N	2026-06-27 21:31:29.181747+00
3008a413-aef7-4ee8-838e-47faac757ca6	03064c75-2a97-40d4-9c81-d7d934627e23	dropoff	الوجهة	المهرة	\N	\N	\N	2026-06-27 21:31:29.181747+00
2521e92f-3113-4f88-9efa-8a951c18dc3a	d835577d-b74f-44d3-a1ea-a3da2e915d16	pickup	نقطة الانطلاق	الحديدة	\N	\N	\N	2026-06-27 21:31:29.201094+00
f4d152c2-f9e3-42c9-bf83-7b90b37eec85	d835577d-b74f-44d3-a1ea-a3da2e915d16	dropoff	الوجهة	شبوة	\N	\N	\N	2026-06-27 21:31:29.201094+00
c8e67d36-c22a-49c1-8757-d6d74c7b8a3d	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	pickup	نقطة الانطلاق	إب	\N	\N	\N	2026-06-27 21:31:29.220932+00
e0ee5f5e-c2ee-421f-93ec-329fe79e8496	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	dropoff	الوجهة	مأرب	\N	\N	\N	2026-06-27 21:31:29.220932+00
74a92296-5505-4815-a6fd-f00181d3f500	0593469e-ea75-49df-9904-7ee0099a78c2	pickup	نقطة الانطلاق	ذمار	\N	\N	\N	2026-06-27 21:31:29.236542+00
2ef9ad6f-a38a-4e55-acb5-908520254a05	0593469e-ea75-49df-9904-7ee0099a78c2	dropoff	الوجهة	الجوف	\N	\N	\N	2026-06-27 21:31:29.236542+00
195fad30-e49c-41c3-bf64-848bcbc1a4d2	9a1133f0-fa50-4f62-8d56-b91a157da1b4	pickup	نقطة الانطلاق	حجة	\N	\N	\N	2026-06-27 21:31:29.259543+00
00343c2c-5162-4e99-bfc0-100723363c1e	9a1133f0-fa50-4f62-8d56-b91a157da1b4	dropoff	الوجهة	لحج	\N	\N	\N	2026-06-27 21:31:29.259543+00
97f8f606-7dc0-4620-b2f8-959ef7033c49	3948cc5a-1d66-4051-a709-dc4c70ccd70b	pickup	نقطة الانطلاق	المهرة	\N	\N	\N	2026-06-27 21:31:29.279381+00
89020845-f769-4cbe-b0a7-0a7770096a48	3948cc5a-1d66-4051-a709-dc4c70ccd70b	dropoff	الوجهة	أبين	\N	\N	\N	2026-06-27 21:31:29.279381+00
a9f381f0-f0a8-4a84-a45e-1086482e36e8	f22995f3-8822-4cd5-9084-90e155f03a7e	pickup	نقطة الانطلاق	شبوة	\N	\N	\N	2026-06-27 21:31:29.302095+00
62291b0c-4943-482e-ba18-562168d7f85a	f22995f3-8822-4cd5-9084-90e155f03a7e	dropoff	الوجهة	البيضاء	\N	\N	\N	2026-06-27 21:31:29.302095+00
0c52b69b-8e59-46de-bb6e-5668e6cdd4ad	69f8e3fd-ea4d-4b1f-8c4f-48378e61e4c0	pickup	نقطة الانطلاق	مأرب	\N	\N	\N	2026-06-27 21:31:29.322792+00
9bde38a4-0714-4a8b-940d-22b12027b3b3	69f8e3fd-ea4d-4b1f-8c4f-48378e61e4c0	dropoff	الوجهة	الضالع	\N	\N	\N	2026-06-27 21:31:29.322792+00
14e6b3ec-3c29-4897-a12d-3b86bfa036ee	8523d380-d49a-4d7d-b12c-db1140057a54	pickup	نقطة الانطلاق	الجوف	\N	\N	\N	2026-06-27 21:31:29.335261+00
d63d454e-98d1-42d4-9786-eacbfa54b33d	8523d380-d49a-4d7d-b12c-db1140057a54	dropoff	الوجهة	ريمة	\N	\N	\N	2026-06-27 21:31:29.335261+00
069601e3-0a61-4679-9ba8-ab59c4417531	d5546654-ce63-4c8f-aa28-a56e07773f60	pickup	نقطة الانطلاق	لحج	\N	\N	\N	2026-06-27 21:31:29.345482+00
eda13dc0-8b0e-44aa-b393-ebf9f4b6f015	d5546654-ce63-4c8f-aa28-a56e07773f60	dropoff	الوجهة	المحويت	\N	\N	\N	2026-06-27 21:31:29.345482+00
de94ab64-4a71-4ad8-af49-0316f34b8a8c	e772a749-c553-4569-b2f9-7f3cfa2604d2	pickup	نقطة الانطلاق	أبين	\N	\N	\N	2026-06-27 21:31:29.356017+00
2f8b03ab-896e-40cb-8af3-9e99e39b47b1	e772a749-c553-4569-b2f9-7f3cfa2604d2	dropoff	الوجهة	عمران	\N	\N	\N	2026-06-27 21:31:29.356017+00
fb6ba59b-a019-49ac-bf2a-b29aeee6a09a	ac0e587e-e1e3-44e3-ad2e-b60483723688	pickup	نقطة الانطلاق	البيضاء	\N	\N	\N	2026-06-27 21:31:29.373543+00
126d4ce4-e32b-444a-b2cb-ff0236ce579d	ac0e587e-e1e3-44e3-ad2e-b60483723688	dropoff	الوجهة	صعدة	\N	\N	\N	2026-06-27 21:31:29.373543+00
45923ad5-2704-483a-bae1-214cb2b0cc0b	a4e32796-ee4d-49d3-a906-89533ff28b8d	pickup	نقطة الانطلاق	الضالع	\N	\N	\N	2026-06-27 21:31:29.38958+00
0812d6f8-2f35-4c15-ba72-450e9e903b18	a4e32796-ee4d-49d3-a906-89533ff28b8d	dropoff	الوجهة	أمانة العاصمة	\N	\N	\N	2026-06-27 21:31:29.38958+00
661bd4dd-8db9-403b-821c-8e9193848a45	7019df41-15a5-48e2-9b0e-4e14f136e0d1	pickup	نقطة الانطلاق	ريمة	\N	\N	\N	2026-06-27 21:31:29.40898+00
8ae97772-35cc-4391-a852-ac59508a23ce	7019df41-15a5-48e2-9b0e-4e14f136e0d1	dropoff	الوجهة	صنعاء	\N	\N	\N	2026-06-27 21:31:29.40898+00
99dee62c-c2a2-442e-9df7-a30cc721bbd1	54b7808e-19cd-49e7-b780-7de5059a37bb	pickup	نقطة الانطلاق	المحويت	\N	\N	\N	2026-06-27 21:31:29.4288+00
c25594bc-14c4-4f49-91af-daf085827ee1	54b7808e-19cd-49e7-b780-7de5059a37bb	dropoff	الوجهة	عدن	\N	\N	\N	2026-06-27 21:31:29.4288+00
a4b5a705-d6cc-45c9-b890-6d06a96b97eb	fe691ec6-e048-4176-beda-2ae477c4241d	pickup	نقطة الانطلاق	عمران	\N	\N	\N	2026-06-27 21:31:29.441553+00
d979a2f2-e5c6-490a-83cb-9d40353df2b2	fe691ec6-e048-4176-beda-2ae477c4241d	dropoff	الوجهة	تعز	\N	\N	\N	2026-06-27 21:31:29.441553+00
c6b6a76c-bf7b-4802-aff4-68bf901b4ab1	3e063702-4820-42c0-b26e-ed4e698d6014	pickup	نقطة الانطلاق	صعدة	\N	\N	\N	2026-06-27 21:31:29.464005+00
76c85591-0d4d-4d79-ada3-4b6d3f7e2b45	3e063702-4820-42c0-b26e-ed4e698d6014	dropoff	الوجهة	حضرموت	\N	\N	\N	2026-06-27 21:31:29.464005+00
a50a46b8-57ab-46a3-bc7e-38f9239dd7d6	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	pickup	نقطة الانطلاق	أمانة العاصمة	\N	\N	\N	2026-06-27 21:31:29.484765+00
3ab784fb-ef7b-4ed7-8ef9-9e04325d3e2f	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	dropoff	الوجهة	الحديدة	\N	\N	\N	2026-06-27 21:31:29.484765+00
5bd08c06-88b9-430b-9209-50d2bbe40483	0746fa65-0672-4e81-9ecd-4ee8aadc7d3d	pickup	نقطة الانطلاق	صنعاء	\N	\N	\N	2026-06-27 21:31:29.503663+00
d01ea4b7-a3a2-47f8-9688-1a6be3037055	0746fa65-0672-4e81-9ecd-4ee8aadc7d3d	dropoff	الوجهة	إب	\N	\N	\N	2026-06-27 21:31:29.503663+00
d18a4056-beb7-4f06-a803-eb0bf8f497c9	95a58129-4019-47b5-8565-ac3bde12b24f	pickup	نقطة الانطلاق	عدن	\N	\N	\N	2026-06-27 21:31:29.510883+00
09e51519-af8e-4f80-ac7f-e878860e2073	95a58129-4019-47b5-8565-ac3bde12b24f	dropoff	الوجهة	ذمار	\N	\N	\N	2026-06-27 21:31:29.510883+00
b08a4dde-8ef3-4d8a-a202-21d26b2d1e4c	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	pickup	نقطة الانطلاق	تعز	\N	\N	\N	2026-06-27 21:31:29.522209+00
0f620b13-a01f-4ba6-a937-0b267e54dcb7	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	dropoff	الوجهة	حجة	\N	\N	\N	2026-06-27 21:31:29.522209+00
eba49cac-e9e2-4a59-b6e1-4bb67a88c87b	a3e6745c-e533-47dc-8941-f577223b0970	pickup	نقطة الانطلاق	حضرموت	\N	\N	\N	2026-06-27 21:31:29.534645+00
a86d2b56-7956-43d8-a818-db257a0819ab	a3e6745c-e533-47dc-8941-f577223b0970	dropoff	الوجهة	المهرة	\N	\N	\N	2026-06-27 21:31:29.534645+00
62ec0cc3-58a2-420b-aed4-d6509b3cae23	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	pickup	نقطة الانطلاق	الحديدة	\N	\N	\N	2026-06-27 21:31:29.549338+00
be0572c6-936a-4732-970c-f2808c5d969a	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	dropoff	الوجهة	شبوة	\N	\N	\N	2026-06-27 21:31:29.549338+00
0d115b9e-4bb2-4f5e-8090-052cb212c2aa	63c96eb0-3c54-4d6b-a809-e3eff14028f6	pickup	نقطة الانطلاق	إب	\N	\N	\N	2026-06-27 21:31:29.563928+00
58b8e5ba-b002-4db7-8432-343c26a7c805	63c96eb0-3c54-4d6b-a809-e3eff14028f6	dropoff	الوجهة	مأرب	\N	\N	\N	2026-06-27 21:31:29.563928+00
ff9a3d90-cf90-4f4a-be03-d726e6e11175	47ee6492-0323-4370-a2ce-87f2ab949376	pickup	نقطة الانطلاق	ذمار	\N	\N	\N	2026-06-27 21:31:29.57841+00
5738ae9c-c0d1-4c35-9080-4554b47c9963	47ee6492-0323-4370-a2ce-87f2ab949376	dropoff	الوجهة	الجوف	\N	\N	\N	2026-06-27 21:31:29.57841+00
26bbb638-7e67-43fd-8caa-ab50dfe0491d	804bbe6b-774b-4a61-9e01-8878d03fe0aa	pickup	نقطة الانطلاق	حجة	\N	\N	\N	2026-06-27 21:31:29.60104+00
35346a35-e63d-4e74-a891-59edd124e3bb	804bbe6b-774b-4a61-9e01-8878d03fe0aa	dropoff	الوجهة	لحج	\N	\N	\N	2026-06-27 21:31:29.60104+00
892fc729-37fa-411b-a991-9857dc5c0933	150b9e3d-77a8-4ded-92a7-d726e0894f10	pickup	نقطة الانطلاق	المهرة	\N	\N	\N	2026-06-27 21:31:29.623742+00
27a60199-1169-4ef7-8aed-47c9a7a6b47b	150b9e3d-77a8-4ded-92a7-d726e0894f10	dropoff	الوجهة	أبين	\N	\N	\N	2026-06-27 21:31:29.623742+00
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, recipient_type, recipient_id, order_id, type, title, body, read, created_at) FROM stdin;
78cb6fd8-c063-42bc-9932-94681c134e4f	customer	d11e300d-ad04-4505-8c93-08814db29210	30ff5962-bb84-4728-9b78-1a7592f2c172	order	تحديث على شحنتك BR-2024-00100	حالة الشحنة: pending_driver	t	2026-06-27 20:31:28.706+00
92650397-be7f-467c-b146-3ca3ea1b4063	customer	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	2d27f7e3-c04d-4982-8c72-e14209ab8132	order	تحديث على شحنتك BR-2024-00101	حالة الشحنة: driver_accepted	f	2026-06-26 20:31:28.721+00
9158a302-8560-476f-921b-0243a6b59f18	customer	b26d7b32-4349-4b4c-b4d0-293b5d36350b	5f362125-8f56-478c-8a83-66c8876bfb09	order	تحديث على شحنتك BR-2024-00102	حالة الشحنة: price_pending	f	2026-06-25 20:31:28.743+00
44470869-6f82-465b-bee7-4dd8094b8092	customer	a45438b7-1346-4cee-b8d6-e73eb569c0a2	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	order	تحديث على شحنتك BR-2024-00103	حالة الشحنة: payment_pending	t	2026-06-24 20:31:28.762+00
adc67fc7-cafc-4fac-9abf-6f607a870e24	customer	fd17baec-b070-4e07-9a56-60660c72c9ef	e8d78110-18b1-4fa1-819e-22754d843206	order	تحديث على شحنتك BR-2024-00104	حالة الشحنة: confirmed	f	2026-06-23 20:31:28.787+00
11e514a2-fc43-409a-997e-991285823c26	customer	ce707c70-c146-4f18-a5d4-07d54aea57b1	5ccded14-fb82-4927-9032-320be5450ab3	order	تحديث على شحنتك BR-2024-00105	حالة الشحنة: in_transit	f	2026-06-22 20:31:28.811+00
7e4e6a67-914d-4df4-810d-c9f9a736da22	customer	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	e67ad9de-eb6c-4a51-92be-aaa08f849894	order	تحديث على شحنتك BR-2024-00106	حالة الشحنة: arriving	t	2026-06-21 20:31:28.83+00
3e2f1ea5-e81d-42c7-85f7-5f901b5d58e2	customer	66e2c149-ff81-4253-b657-045f6e4237bf	71c0dfb7-961b-4538-ad5a-91e38666d2db	order	تحديث على شحنتك BR-2024-00107	حالة الشحنة: delivered	f	2026-06-20 20:31:28.854+00
5702a463-4f91-4116-ad92-e3bbe8da030b	customer	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	d7e9d04b-b537-4a1c-afea-e9e433d75075	order	تحديث على شحنتك BR-2024-00108	حالة الشحنة: delivered	f	2026-06-19 20:31:28.877+00
57ea6e8e-3659-4241-b442-35015075915a	customer	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	fb0673bb-be39-42d9-9c9a-5b09af2406fd	order	تحديث على شحنتك BR-2024-00109	حالة الشحنة: delivered	t	2026-06-18 20:31:28.899+00
58808d5f-5635-4149-b70b-2797b1033c38	customer	546d891d-6dd5-4e2f-b43e-84a62eb846bc	86f8e194-7e7d-4a57-ba3d-208da353da26	order	تحديث على شحنتك BR-2024-00110	حالة الشحنة: cancelled	f	2026-06-17 20:31:28.907+00
47ac1df8-690e-4a8a-8540-823da09b7cd4	customer	2c80b043-875f-4e0c-89ae-a57bd1d6df07	9df9a295-4684-49ff-b304-967c7f6b284f	order	تحديث على شحنتك BR-2024-00111	حالة الشحنة: pending_driver	f	2026-06-16 20:31:28.917+00
364a4e9f-77f8-4168-af55-24cfa2958316	customer	54069187-ee9b-4a64-8d41-21ceec0821fc	eb807837-7e7d-4bfb-87d1-3841e002e14b	order	تحديث على شحنتك BR-2024-00112	حالة الشحنة: driver_accepted	t	2026-06-15 20:31:28.928+00
a33f191b-352e-4a32-9329-e3edb5d8dac7	customer	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	e364df7f-0ded-4e73-8c6f-bf087c1297d1	order	تحديث على شحنتك BR-2024-00113	حالة الشحنة: price_pending	f	2026-06-14 20:31:28.945+00
6b33c8ba-676d-4b2f-8ce6-6b110d3bd543	customer	d11e300d-ad04-4505-8c93-08814db29210	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	order	تحديث على شحنتك BR-2024-00114	حالة الشحنة: payment_pending	f	2026-06-13 20:31:28.968+00
4f2424d9-0f61-4964-b868-8b6889838028	customer	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	order	تحديث على شحنتك BR-2024-00115	حالة الشحنة: confirmed	t	2026-06-12 20:31:28.99+00
caacb768-e55c-4eed-b772-8887abc15e67	customer	b26d7b32-4349-4b4c-b4d0-293b5d36350b	47581c1a-11ca-41c6-b09b-b63243cf3147	order	تحديث على شحنتك BR-2024-00116	حالة الشحنة: in_transit	f	2026-06-11 20:31:29.018+00
147d4abd-58d8-4871-8009-01a8928d9051	customer	a45438b7-1346-4cee-b8d6-e73eb569c0a2	12fdb337-149d-457e-8686-5fcca3991d64	order	تحديث على شحنتك BR-2024-00117	حالة الشحنة: arriving	f	2026-06-10 20:31:29.038+00
dc4548fd-3fc4-4ec2-a7eb-04759ccd9388	customer	fd17baec-b070-4e07-9a56-60660c72c9ef	a7838df3-1844-4456-aa8a-259b49c7b732	order	تحديث على شحنتك BR-2024-00118	حالة الشحنة: delivered	t	2026-06-09 20:31:29.064+00
3347a881-92da-481d-8161-62f55b8d8195	customer	ce707c70-c146-4f18-a5d4-07d54aea57b1	3f87ca2a-cee4-495b-84ee-d3392620b6ad	order	تحديث على شحنتك BR-2024-00119	حالة الشحنة: delivered	f	2026-06-08 20:31:29.096+00
b1036465-a1b3-4628-8043-2a7df2430881	customer	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	353db9cc-b002-4c6e-bc7d-8976b378bec6	order	تحديث على شحنتك BR-2024-00120	حالة الشحنة: delivered	f	2026-06-07 20:31:29.122+00
3f49135d-505a-40d3-bc7a-f34416850ef3	customer	66e2c149-ff81-4253-b657-045f6e4237bf	c2f226fe-ee6f-43b1-89e4-d149ed44e9e5	order	تحديث على شحنتك BR-2024-00121	حالة الشحنة: cancelled	t	2026-06-06 20:31:29.129+00
f34ebcf9-3449-467c-83fd-c1f98493afd0	customer	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	57b45dd0-841c-45db-b88e-6dc5479a759a	order	تحديث على شحنتك BR-2024-00122	حالة الشحنة: pending_driver	f	2026-06-05 20:31:29.146+00
dea9895c-123e-4ec7-a31f-aac5258ee7c9	customer	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	9d56cc4f-663b-4658-91a8-139bf206e010	order	تحديث على شحنتك BR-2024-00123	حالة الشحنة: driver_accepted	f	2026-06-04 20:31:29.156+00
57811620-cf9b-41df-b9f6-cf3b43fff7fc	customer	546d891d-6dd5-4e2f-b43e-84a62eb846bc	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	order	تحديث على شحنتك BR-2024-00124	حالة الشحنة: price_pending	t	2026-06-03 20:31:29.175+00
530d421a-5853-498a-968a-3ac0ceceeb25	customer	2c80b043-875f-4e0c-89ae-a57bd1d6df07	03064c75-2a97-40d4-9c81-d7d934627e23	order	تحديث على شحنتك BR-2024-00125	حالة الشحنة: payment_pending	f	2026-06-02 20:31:29.194+00
d0e42a82-36eb-44f1-ae93-b229075ee3e0	customer	54069187-ee9b-4a64-8d41-21ceec0821fc	d835577d-b74f-44d3-a1ea-a3da2e915d16	order	تحديث على شحنتك BR-2024-00126	حالة الشحنة: confirmed	f	2026-06-01 20:31:29.212+00
9e04471b-821d-4db5-a224-06b0474c3b81	customer	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	order	تحديث على شحنتك BR-2024-00127	حالة الشحنة: in_transit	t	2026-05-31 20:31:29.231+00
7d13b87a-65c1-4324-8dcd-1274e6a4f025	customer	d11e300d-ad04-4505-8c93-08814db29210	0593469e-ea75-49df-9904-7ee0099a78c2	order	تحديث على شحنتك BR-2024-00128	حالة الشحنة: arriving	f	2026-05-30 20:31:29.254+00
01fd3010-7d51-4798-a33b-303e3d20e535	customer	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	9a1133f0-fa50-4f62-8d56-b91a157da1b4	order	تحديث على شحنتك BR-2024-00129	حالة الشحنة: delivered	f	2026-05-29 20:31:29.274+00
fdd1eec6-8dc1-4d95-9058-1744f6bd9489	customer	b26d7b32-4349-4b4c-b4d0-293b5d36350b	3948cc5a-1d66-4051-a709-dc4c70ccd70b	order	تحديث على شحنتك BR-2024-00130	حالة الشحنة: delivered	t	2026-05-28 20:31:29.296+00
e9554ccb-fc49-492d-9ef1-dcf5cd0e4072	customer	a45438b7-1346-4cee-b8d6-e73eb569c0a2	f22995f3-8822-4cd5-9084-90e155f03a7e	order	تحديث على شحنتك BR-2024-00131	حالة الشحنة: delivered	f	2026-05-27 20:31:29.317+00
a4261c1c-3039-44de-ab9f-19b211dc50b8	customer	fd17baec-b070-4e07-9a56-60660c72c9ef	69f8e3fd-ea4d-4b1f-8c4f-48378e61e4c0	order	تحديث على شحنتك BR-2024-00132	حالة الشحنة: cancelled	f	2026-05-26 20:31:29.329+00
aca197a5-b171-482f-b423-44dcf4658774	customer	ce707c70-c146-4f18-a5d4-07d54aea57b1	8523d380-d49a-4d7d-b12c-db1140057a54	order	تحديث على شحنتك BR-2024-00133	حالة الشحنة: pending_driver	t	2026-05-25 20:31:29.34+00
e60c020d-0995-45d1-acae-b19bea52e1bc	customer	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	d5546654-ce63-4c8f-aa28-a56e07773f60	order	تحديث على شحنتك BR-2024-00134	حالة الشحنة: driver_accepted	f	2026-05-24 20:31:29.351+00
eda0777f-75e4-4783-954a-88565e31c7dc	customer	66e2c149-ff81-4253-b657-045f6e4237bf	e772a749-c553-4569-b2f9-7f3cfa2604d2	order	تحديث على شحنتك BR-2024-00135	حالة الشحنة: price_pending	f	2026-05-23 20:31:29.367+00
23f5ac79-75c7-4d08-94c3-7fec5c1f98c4	customer	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	ac0e587e-e1e3-44e3-ad2e-b60483723688	order	تحديث على شحنتك BR-2024-00136	حالة الشحنة: payment_pending	t	2026-05-22 20:31:29.383+00
d0d8716d-76b9-422e-81e0-0e5e2b0b58ad	customer	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	a4e32796-ee4d-49d3-a906-89533ff28b8d	order	تحديث على شحنتك BR-2024-00137	حالة الشحنة: confirmed	f	2026-05-21 20:31:29.403+00
096d2563-68eb-4d96-8ee8-0a06df4ae48c	customer	546d891d-6dd5-4e2f-b43e-84a62eb846bc	7019df41-15a5-48e2-9b0e-4e14f136e0d1	order	تحديث على شحنتك BR-2024-00138	حالة الشحنة: in_transit	f	2026-05-20 20:31:29.42+00
21f76e46-f4e8-48c3-9a3b-9439095b00d3	customer	2c80b043-875f-4e0c-89ae-a57bd1d6df07	54b7808e-19cd-49e7-b780-7de5059a37bb	order	تحديث على شحنتك BR-2024-00139	حالة الشحنة: arriving	t	2026-05-19 20:31:29.435+00
02a14ca5-d994-4928-b83c-66f8f0368069	customer	54069187-ee9b-4a64-8d41-21ceec0821fc	fe691ec6-e048-4176-beda-2ae477c4241d	order	تحديث على شحنتك BR-2024-00140	حالة الشحنة: delivered	f	2026-05-18 20:31:29.458+00
14ebd6b9-2b75-4628-b30b-85f2fa924cac	customer	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	3e063702-4820-42c0-b26e-ed4e698d6014	order	تحديث على شحنتك BR-2024-00141	حالة الشحنة: delivered	f	2026-05-17 20:31:29.479+00
701925b4-38d6-46a2-979e-ddb94249d2bc	customer	d11e300d-ad04-4505-8c93-08814db29210	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	order	تحديث على شحنتك BR-2024-00142	حالة الشحنة: delivered	t	2026-05-16 20:31:29.498+00
480a94fe-9f8a-4684-822c-be589d95bac4	customer	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	0746fa65-0672-4e81-9ecd-4ee8aadc7d3d	order	تحديث على شحنتك BR-2024-00143	حالة الشحنة: cancelled	f	2026-05-15 20:31:29.505+00
b0d385be-db45-4452-ba72-34a5bcb362bf	customer	b26d7b32-4349-4b4c-b4d0-293b5d36350b	95a58129-4019-47b5-8565-ac3bde12b24f	order	تحديث على شحنتك BR-2024-00144	حالة الشحنة: pending_driver	f	2026-05-14 20:31:29.516+00
5717ec68-3a66-4766-b6ce-5ea57b85b389	customer	a45438b7-1346-4cee-b8d6-e73eb569c0a2	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	order	تحديث على شحنتك BR-2024-00145	حالة الشحنة: driver_accepted	t	2026-05-13 20:31:29.528+00
fb4754b5-415d-4b52-9011-e7538f4e2fdd	customer	fd17baec-b070-4e07-9a56-60660c72c9ef	a3e6745c-e533-47dc-8941-f577223b0970	order	تحديث على شحنتك BR-2024-00146	حالة الشحنة: price_pending	f	2026-05-12 20:31:29.544+00
facc18c9-ca3d-4aee-a998-942b678dc857	customer	ce707c70-c146-4f18-a5d4-07d54aea57b1	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	order	تحديث على شحنتك BR-2024-00147	حالة الشحنة: payment_pending	f	2026-05-11 20:31:29.558+00
d20b4b09-8382-4364-a1cf-e4bf2a6ed69d	customer	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	63c96eb0-3c54-4d6b-a809-e3eff14028f6	order	تحديث على شحنتك BR-2024-00148	حالة الشحنة: confirmed	t	2026-05-10 20:31:29.572+00
fb559d09-9d06-49bc-8276-a9c482eca6e7	customer	66e2c149-ff81-4253-b657-045f6e4237bf	47ee6492-0323-4370-a2ce-87f2ab949376	order	تحديث على شحنتك BR-2024-00149	حالة الشحنة: in_transit	f	2026-05-09 20:31:29.592+00
626f1af9-c867-4db0-a015-5b291d6914c1	customer	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	804bbe6b-774b-4a61-9e01-8878d03fe0aa	order	تحديث على شحنتك BR-2024-00150	حالة الشحنة: arriving	f	2026-05-08 20:31:29.618+00
f285c9e8-9486-4696-8161-87e9d6b8bc2b	customer	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	150b9e3d-77a8-4ded-92a7-d726e0894f10	order	تحديث على شحنتك BR-2024-00151	حالة الشحنة: delivered	t	2026-05-07 20:31:29.638+00
61841ee5-496e-4448-921c-1d6ce01b96e4	admin	\N	\N	payment	دفع جديد بانتظار المراجعة	وصل إيصال دفع جديد بحاجة لمراجعة	f	2026-06-27 20:31:29.645+00
029f0a70-9479-4b01-a213-7ce93a0cc3f2	admin	\N	\N	agent	وكيل جديد يطلب التوثيق	انضم وكيل جديد بانتظار المراجعة والتوثيق	f	2026-06-27 18:31:29.645+00
13dde6e6-8c40-4ced-a360-896cafee1db0	admin	\N	\N	system	نسخة احتياطية مكتملة	تم حفظ النسخة الاحتياطية اليومية بنجاح	t	2026-06-26 21:31:29.645+00
\.


--
-- Data for Name: order_bids; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_bids (id, order_id, agent_id, driver_name, region, vehicle_type, price, estimated_hours, rating, trips_count, verified, accepted, created_at) FROM stdin;
5a71b2f8-db20-4d79-887b-2df7bbd88568	30ff5962-bb84-4728-9b78-1a7592f2c172	a577b0c0-3663-4b81-8609-cdb5eaee92d7	أحمد علي الشرجبي	أمانة العاصمة	trailer	40000	16	4.4	73	t	f	2026-06-27 21:31:28.70337+00
2b9a5d30-e16f-44b4-94ed-605ddd8b46b9	30ff5962-bb84-4728-9b78-1a7592f2c172	6416c8eb-3dc9-4667-b043-ff97ddb5e457	محمد حسين القيسي	صنعاء	large_truck	43000	18	4.8	120	t	f	2026-06-27 21:31:28.70337+00
78aa50c3-d1d8-44a1-8cdf-92cbbf2efbd0	30ff5962-bb84-4728-9b78-1a7592f2c172	3221b11c-540c-42a3-91b7-ba388e2011c4	عمر عبدالله الحمدي	عدن	medium_truck	46000	20	4.4	70	t	f	2026-06-27 21:31:28.70337+00
e370d60c-85d0-4cee-ae8f-a14073b540e2	57b45dd0-841c-45db-b88e-6dc5479a759a	a577b0c0-3663-4b81-8609-cdb5eaee92d7	أحمد علي الشرجبي	أمانة العاصمة	trailer	40000	16	4.4	73	t	f	2026-06-27 21:31:29.143807+00
933aaff5-2de9-4568-b7a6-c5c581584c7b	57b45dd0-841c-45db-b88e-6dc5479a759a	6416c8eb-3dc9-4667-b043-ff97ddb5e457	محمد حسين القيسي	صنعاء	large_truck	43000	18	4.8	120	t	f	2026-06-27 21:31:29.143807+00
061d2832-f693-4640-9eb4-443c51911b60	57b45dd0-841c-45db-b88e-6dc5479a759a	3221b11c-540c-42a3-91b7-ba388e2011c4	عمر عبدالله الحمدي	عدن	medium_truck	46000	20	4.4	70	t	f	2026-06-27 21:31:29.143807+00
\.


--
-- Data for Name: order_timeline; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_timeline (id, order_id, status, label, completed, current, event_time, created_at) FROM stdin;
880af607-d2bb-492a-a6cb-e8a2198a89c1	30ff5962-bb84-4728-9b78-1a7592f2c172	pending_driver	pending_driver	f	t	2026-06-27 13:31:28.695+00	2026-06-27 21:31:28.699112+00
beddca4d-0a47-43bf-a12e-ec5da0b38894	30ff5962-bb84-4728-9b78-1a7592f2c172	driver_accepted	driver_accepted	f	f	\N	2026-06-27 21:31:28.699112+00
ebe30b19-25e2-4bfd-ad48-3075d96ef8d2	30ff5962-bb84-4728-9b78-1a7592f2c172	price_pending	price_pending	f	f	\N	2026-06-27 21:31:28.699112+00
746ed5a1-7162-4f55-9b2d-9b4b069f3119	30ff5962-bb84-4728-9b78-1a7592f2c172	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.699112+00
66cbd3ec-3b63-4c12-be98-9e534f04a330	30ff5962-bb84-4728-9b78-1a7592f2c172	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.699112+00
864fc921-a7d3-42f5-ba52-1b0d717fe827	30ff5962-bb84-4728-9b78-1a7592f2c172	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.699112+00
67b0e9b2-a38b-4640-849b-84f123d966b1	30ff5962-bb84-4728-9b78-1a7592f2c172	arriving	arriving	f	f	\N	2026-06-27 21:31:28.699112+00
6d8bc1b5-725a-4f9e-ac8e-580fd7474c40	30ff5962-bb84-4728-9b78-1a7592f2c172	delivered	delivered	f	f	\N	2026-06-27 21:31:28.699112+00
0d3928b8-415d-4e9c-a04b-a878b6f12daa	2d27f7e3-c04d-4982-8c72-e14209ab8132	pending_driver	pending_driver	t	f	2026-06-26 13:31:28.716+00	2026-06-27 21:31:28.718822+00
93998de9-b3b6-46fa-ae6e-1860d512f3a6	2d27f7e3-c04d-4982-8c72-e14209ab8132	driver_accepted	driver_accepted	f	t	2026-06-26 14:31:28.716+00	2026-06-27 21:31:28.718822+00
349cc8eb-f4d1-4eac-9486-6a3a38cad579	2d27f7e3-c04d-4982-8c72-e14209ab8132	price_pending	price_pending	f	f	\N	2026-06-27 21:31:28.718822+00
13efdff6-533a-4dc8-8831-6e33a9e0b6c5	2d27f7e3-c04d-4982-8c72-e14209ab8132	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.718822+00
32954650-2950-4837-9fe4-1e496f640f6e	2d27f7e3-c04d-4982-8c72-e14209ab8132	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.718822+00
ebb43238-7dee-4fcb-8cb6-e968d1f7cf76	2d27f7e3-c04d-4982-8c72-e14209ab8132	packed	packed	f	f	\N	2026-06-27 21:31:28.718822+00
ac99fd82-bfb5-4182-b825-beed06dbff5b	2d27f7e3-c04d-4982-8c72-e14209ab8132	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.718822+00
b5e76d0f-af3a-49ca-89fc-a61e911f367d	2d27f7e3-c04d-4982-8c72-e14209ab8132	delivered	delivered	f	f	\N	2026-06-27 21:31:28.718822+00
721ff960-27f2-4b95-8b65-1ead09d38816	5f362125-8f56-478c-8a83-66c8876bfb09	pending_driver	pending_driver	t	f	2026-06-25 13:31:28.732+00	2026-06-27 21:31:28.733917+00
0d69cd22-9c5e-4f90-bd75-510888cc6e25	5f362125-8f56-478c-8a83-66c8876bfb09	driver_accepted	driver_accepted	t	f	2026-06-25 14:31:28.732+00	2026-06-27 21:31:28.733917+00
f28181a9-f3f9-4d53-acab-75aa67cbe66e	5f362125-8f56-478c-8a83-66c8876bfb09	price_pending	price_pending	f	t	2026-06-25 15:31:28.732+00	2026-06-27 21:31:28.733917+00
0a4fbbaa-bf89-43f4-ab43-667df6e4bc20	5f362125-8f56-478c-8a83-66c8876bfb09	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.733917+00
b66da02a-a189-4235-8b20-da076d260f03	5f362125-8f56-478c-8a83-66c8876bfb09	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.733917+00
75473a85-a34a-4605-97f8-d890dd54b828	5f362125-8f56-478c-8a83-66c8876bfb09	packed	packed	f	f	\N	2026-06-27 21:31:28.733917+00
bb4e4fe3-dcf0-4331-b10a-1b00d9018b60	5f362125-8f56-478c-8a83-66c8876bfb09	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.733917+00
5a4bb2b8-a30a-4bda-b6e3-c22a72b4db6b	5f362125-8f56-478c-8a83-66c8876bfb09	delivered	delivered	f	f	\N	2026-06-27 21:31:28.733917+00
c3089b11-0284-46df-a122-d94b483d6271	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	pending_driver	pending_driver	t	f	2026-06-24 13:31:28.753+00	2026-06-27 21:31:28.754156+00
da19b395-7979-4b55-b885-c244e3c214a6	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	driver_accepted	driver_accepted	t	f	2026-06-24 14:31:28.753+00	2026-06-27 21:31:28.754156+00
1d4cf4c1-5386-43db-a988-f000fde4a7f1	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	price_pending	price_pending	t	f	2026-06-24 15:31:28.753+00	2026-06-27 21:31:28.754156+00
c25e9893-acdf-433f-9d77-1ec2ac70a543	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	payment_pending	payment_pending	f	t	2026-06-24 16:31:28.753+00	2026-06-27 21:31:28.754156+00
4bc42e13-466d-4c1d-88ca-8d5cacf6de40	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.754156+00
37ff73de-80f8-410e-98f1-758d3d2a39ee	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	packed	packed	f	f	\N	2026-06-27 21:31:28.754156+00
d9c3e391-b696-47a3-a5a8-950d8be3dcf2	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.754156+00
574ae0a0-7453-4b54-98a1-04660a65ae19	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	delivered	delivered	f	f	\N	2026-06-27 21:31:28.754156+00
f68241a1-1150-4413-ab1d-65b631f477d2	e8d78110-18b1-4fa1-819e-22754d843206	pending_driver	pending_driver	t	f	2026-06-23 13:31:28.77+00	2026-06-27 21:31:28.772605+00
e0da45df-96d4-46b7-90ad-e502769e6163	e8d78110-18b1-4fa1-819e-22754d843206	driver_accepted	driver_accepted	t	f	2026-06-23 14:31:28.77+00	2026-06-27 21:31:28.772605+00
f43c8cc8-d465-43fa-a62f-d44261a27c81	e8d78110-18b1-4fa1-819e-22754d843206	price_pending	price_pending	t	f	2026-06-23 15:31:28.77+00	2026-06-27 21:31:28.772605+00
ec5f5d1f-6d3f-418c-8998-21c43d7d6a1f	e8d78110-18b1-4fa1-819e-22754d843206	payment_pending	payment_pending	t	f	2026-06-23 16:31:28.77+00	2026-06-27 21:31:28.772605+00
7fa52b62-7a88-4c45-bf2e-8650948b762c	e8d78110-18b1-4fa1-819e-22754d843206	confirmed	confirmed	f	t	2026-06-23 17:31:28.77+00	2026-06-27 21:31:28.772605+00
3d8c2fd4-007a-4696-bbcb-ec15558e7aaf	e8d78110-18b1-4fa1-819e-22754d843206	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.772605+00
d14d44d4-68c5-40d3-b925-039521796a4a	e8d78110-18b1-4fa1-819e-22754d843206	arriving	arriving	f	f	\N	2026-06-27 21:31:28.772605+00
1e324cf0-0cb7-4c40-862a-2ed20d1cec4c	e8d78110-18b1-4fa1-819e-22754d843206	delivered	delivered	f	f	\N	2026-06-27 21:31:28.772605+00
cec80fb7-7571-4eea-b910-f7e67e505945	5ccded14-fb82-4927-9032-320be5450ab3	pending_driver	pending_driver	t	f	2026-06-22 13:31:28.796+00	2026-06-27 21:31:28.798226+00
f529eed9-d8e3-4f2d-8194-b7d9040aca98	5ccded14-fb82-4927-9032-320be5450ab3	driver_accepted	driver_accepted	t	f	2026-06-22 14:31:28.796+00	2026-06-27 21:31:28.798226+00
16ceeb0d-32a0-43fb-8d82-91acf83fe635	5ccded14-fb82-4927-9032-320be5450ab3	price_pending	price_pending	t	f	2026-06-22 15:31:28.796+00	2026-06-27 21:31:28.798226+00
d5a1e8b9-a273-4e04-bbaf-8fb617e21cd4	5ccded14-fb82-4927-9032-320be5450ab3	payment_pending	payment_pending	t	f	2026-06-22 16:31:28.796+00	2026-06-27 21:31:28.798226+00
01121be7-7a0f-42af-848a-48455b7a63bb	5ccded14-fb82-4927-9032-320be5450ab3	confirmed	confirmed	t	f	2026-06-22 17:31:28.796+00	2026-06-27 21:31:28.798226+00
a1bb930d-b9f6-430a-8844-5a28f51ca756	5ccded14-fb82-4927-9032-320be5450ab3	in_transit	in_transit	f	t	2026-06-22 18:31:28.796+00	2026-06-27 21:31:28.798226+00
cd3cd185-829e-47ca-b0b3-3a509a21edaf	5ccded14-fb82-4927-9032-320be5450ab3	arriving	arriving	f	f	\N	2026-06-27 21:31:28.798226+00
3826e41e-676c-466c-8fbb-05319f9e7b1a	5ccded14-fb82-4927-9032-320be5450ab3	delivered	delivered	f	f	\N	2026-06-27 21:31:28.798226+00
d0fb3e84-cc81-46a9-9e9b-a75b72c6999f	e67ad9de-eb6c-4a51-92be-aaa08f849894	pending_driver	pending_driver	t	f	2026-06-21 13:31:28.822+00	2026-06-27 21:31:28.823289+00
0d2944d7-d27d-48d3-ae4b-b680bb58b7f4	e67ad9de-eb6c-4a51-92be-aaa08f849894	driver_accepted	driver_accepted	t	f	2026-06-21 14:31:28.822+00	2026-06-27 21:31:28.823289+00
b9ff78ef-7759-4fdf-932d-8028737b3d12	e67ad9de-eb6c-4a51-92be-aaa08f849894	price_pending	price_pending	t	f	2026-06-21 15:31:28.822+00	2026-06-27 21:31:28.823289+00
6d890d39-d954-4bcf-8821-b5a3c1b2d3ea	e67ad9de-eb6c-4a51-92be-aaa08f849894	payment_pending	payment_pending	t	f	2026-06-21 16:31:28.822+00	2026-06-27 21:31:28.823289+00
ca1bbb5a-2dee-4dba-b72c-d151a31e5307	e67ad9de-eb6c-4a51-92be-aaa08f849894	confirmed	confirmed	t	f	2026-06-21 17:31:28.822+00	2026-06-27 21:31:28.823289+00
06fe5279-8a7c-43a9-a023-e557c3089110	e67ad9de-eb6c-4a51-92be-aaa08f849894	in_transit	in_transit	t	f	2026-06-21 18:31:28.822+00	2026-06-27 21:31:28.823289+00
db7820ee-b298-4d95-86f3-8532cdc85570	e67ad9de-eb6c-4a51-92be-aaa08f849894	arriving	arriving	f	t	2026-06-21 19:31:28.822+00	2026-06-27 21:31:28.823289+00
d4f46655-9403-40b8-899f-554d76282197	e67ad9de-eb6c-4a51-92be-aaa08f849894	delivered	delivered	f	f	\N	2026-06-27 21:31:28.823289+00
c8bba613-b9d8-4868-aab4-ef1394ac6e38	71c0dfb7-961b-4538-ad5a-91e38666d2db	pending_driver	pending_driver	t	f	2026-06-20 13:31:28.841+00	2026-06-27 21:31:28.841531+00
8148ec03-ad65-4012-8858-c16bfdf8c72e	71c0dfb7-961b-4538-ad5a-91e38666d2db	driver_accepted	driver_accepted	t	f	2026-06-20 14:31:28.841+00	2026-06-27 21:31:28.841531+00
c1ede18a-71be-402d-b107-3dcbfe860cb5	71c0dfb7-961b-4538-ad5a-91e38666d2db	price_pending	price_pending	t	f	2026-06-20 15:31:28.841+00	2026-06-27 21:31:28.841531+00
765d3059-3bf1-4298-8a23-14d3c09156e2	71c0dfb7-961b-4538-ad5a-91e38666d2db	payment_pending	payment_pending	t	f	2026-06-20 16:31:28.841+00	2026-06-27 21:31:28.841531+00
8680b630-db7b-486e-86b0-4462b41caf3c	71c0dfb7-961b-4538-ad5a-91e38666d2db	confirmed	confirmed	t	f	2026-06-20 17:31:28.841+00	2026-06-27 21:31:28.841531+00
cedc3be4-0d64-4f11-8ac8-d0a67fc0d31b	71c0dfb7-961b-4538-ad5a-91e38666d2db	packed	packed	t	f	2026-06-20 18:31:28.841+00	2026-06-27 21:31:28.841531+00
250817bd-2433-4070-b722-320a27b7213f	71c0dfb7-961b-4538-ad5a-91e38666d2db	in_transit	in_transit	t	f	2026-06-20 19:31:28.841+00	2026-06-27 21:31:28.841531+00
26f94306-70fc-4442-865d-98277eb4bb14	71c0dfb7-961b-4538-ad5a-91e38666d2db	delivered	delivered	f	t	2026-06-20 20:31:28.841+00	2026-06-27 21:31:28.841531+00
fcf47886-1290-486e-ad53-1fc57500a755	d7e9d04b-b537-4a1c-afea-e9e433d75075	pending_driver	pending_driver	t	f	2026-06-19 13:31:28.864+00	2026-06-27 21:31:28.86534+00
764410f4-c633-4e2f-9d24-d30f33d348f8	d7e9d04b-b537-4a1c-afea-e9e433d75075	driver_accepted	driver_accepted	t	f	2026-06-19 14:31:28.864+00	2026-06-27 21:31:28.86534+00
b0eb2200-ab01-4b5e-acaa-ec87e9654531	d7e9d04b-b537-4a1c-afea-e9e433d75075	price_pending	price_pending	t	f	2026-06-19 15:31:28.864+00	2026-06-27 21:31:28.86534+00
e28e582e-5a0e-4402-9d98-65a1ef18a31e	d7e9d04b-b537-4a1c-afea-e9e433d75075	payment_pending	payment_pending	t	f	2026-06-19 16:31:28.864+00	2026-06-27 21:31:28.86534+00
15f18898-8fe1-4fbc-be2a-31522d5ca254	d7e9d04b-b537-4a1c-afea-e9e433d75075	confirmed	confirmed	t	f	2026-06-19 17:31:28.864+00	2026-06-27 21:31:28.86534+00
b33254d1-fd15-4f9f-aa4f-77ffecaefdbc	d7e9d04b-b537-4a1c-afea-e9e433d75075	packed	packed	t	f	2026-06-19 18:31:28.864+00	2026-06-27 21:31:28.86534+00
a9f70f41-b204-4cee-955f-526b332caf39	d7e9d04b-b537-4a1c-afea-e9e433d75075	in_transit	in_transit	t	f	2026-06-19 19:31:28.864+00	2026-06-27 21:31:28.86534+00
891ed754-2dc6-413c-a1c9-28aecd15de87	d7e9d04b-b537-4a1c-afea-e9e433d75075	delivered	delivered	f	t	2026-06-19 20:31:28.864+00	2026-06-27 21:31:28.86534+00
388bd763-d338-4de5-a1d9-0c1f2c0ac310	fb0673bb-be39-42d9-9c9a-5b09af2406fd	pending_driver	pending_driver	t	f	2026-06-18 13:31:28.886+00	2026-06-27 21:31:28.887227+00
b47fcd3f-9d4c-4109-9483-e926bf084b45	fb0673bb-be39-42d9-9c9a-5b09af2406fd	driver_accepted	driver_accepted	t	f	2026-06-18 14:31:28.886+00	2026-06-27 21:31:28.887227+00
8cece252-28be-469c-9333-1fa73e6a5550	fb0673bb-be39-42d9-9c9a-5b09af2406fd	price_pending	price_pending	t	f	2026-06-18 15:31:28.886+00	2026-06-27 21:31:28.887227+00
57f23f15-fb01-4754-b24f-2042e48ac56b	fb0673bb-be39-42d9-9c9a-5b09af2406fd	payment_pending	payment_pending	t	f	2026-06-18 16:31:28.886+00	2026-06-27 21:31:28.887227+00
1ce7fe6a-21c7-4066-80e3-8319e50339ab	fb0673bb-be39-42d9-9c9a-5b09af2406fd	confirmed	confirmed	t	f	2026-06-18 17:31:28.886+00	2026-06-27 21:31:28.887227+00
7cf6caeb-d78d-40e4-b48b-04861f918f12	fb0673bb-be39-42d9-9c9a-5b09af2406fd	in_transit	in_transit	t	f	2026-06-18 18:31:28.886+00	2026-06-27 21:31:28.887227+00
b8a6f3f7-08c0-40d5-a0a9-209ea87df39f	fb0673bb-be39-42d9-9c9a-5b09af2406fd	arriving	arriving	t	f	2026-06-18 19:31:28.886+00	2026-06-27 21:31:28.887227+00
d199b77e-c4fc-4347-957a-c7474f858f07	fb0673bb-be39-42d9-9c9a-5b09af2406fd	delivered	delivered	f	t	2026-06-18 20:31:28.886+00	2026-06-27 21:31:28.887227+00
d7ec0a5d-1917-4372-99eb-91a2843b2238	9df9a295-4684-49ff-b304-967c7f6b284f	pending_driver	pending_driver	f	t	2026-06-16 13:31:28.915+00	2026-06-27 21:31:28.915648+00
f3168b3f-6bcf-481a-a616-b8ce375197bc	9df9a295-4684-49ff-b304-967c7f6b284f	driver_accepted	driver_accepted	f	f	\N	2026-06-27 21:31:28.915648+00
1bc40d70-c197-4d5e-9868-978e41583c9e	9df9a295-4684-49ff-b304-967c7f6b284f	price_pending	price_pending	f	f	\N	2026-06-27 21:31:28.915648+00
2b31fd79-4796-4187-a9c3-89a2da78885a	9df9a295-4684-49ff-b304-967c7f6b284f	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.915648+00
1a85c147-0cd2-4f8b-8d3b-7a4702bf20cd	9df9a295-4684-49ff-b304-967c7f6b284f	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.915648+00
2358e4bf-5316-42be-a399-9d0732b2427a	9df9a295-4684-49ff-b304-967c7f6b284f	packed	packed	f	f	\N	2026-06-27 21:31:28.915648+00
35aec5fb-c950-4ba0-8b7f-a4070d07e1f9	9df9a295-4684-49ff-b304-967c7f6b284f	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.915648+00
8eb4b35c-50ab-436b-be85-8c48e780868b	9df9a295-4684-49ff-b304-967c7f6b284f	delivered	delivered	f	f	\N	2026-06-27 21:31:28.915648+00
9f5b2186-e866-486c-9de2-b01370dbdde4	eb807837-7e7d-4bfb-87d1-3841e002e14b	pending_driver	pending_driver	t	f	2026-06-15 13:31:28.925+00	2026-06-27 21:31:28.925979+00
0db5c53f-8f52-4346-96c1-b379fb6d642b	eb807837-7e7d-4bfb-87d1-3841e002e14b	driver_accepted	driver_accepted	f	t	2026-06-15 14:31:28.925+00	2026-06-27 21:31:28.925979+00
c26a3ae0-3e3e-4531-b7c8-715c9f87b0ed	eb807837-7e7d-4bfb-87d1-3841e002e14b	price_pending	price_pending	f	f	\N	2026-06-27 21:31:28.925979+00
f1e2b3ab-abfe-4af1-b65e-5729b879d0f7	eb807837-7e7d-4bfb-87d1-3841e002e14b	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.925979+00
7b52ed05-fa27-44e3-82d5-733be292a2a0	eb807837-7e7d-4bfb-87d1-3841e002e14b	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.925979+00
282905e4-87f1-4d10-8ab5-65d635a4ce27	eb807837-7e7d-4bfb-87d1-3841e002e14b	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.925979+00
d90f75c6-dd69-4a36-bf38-8b202b655c99	eb807837-7e7d-4bfb-87d1-3841e002e14b	arriving	arriving	f	f	\N	2026-06-27 21:31:28.925979+00
9f6b9f19-250b-4140-929f-64e2604298ce	eb807837-7e7d-4bfb-87d1-3841e002e14b	delivered	delivered	f	f	\N	2026-06-27 21:31:28.925979+00
f849d54f-35f2-4a0a-bd36-bcafd853323a	e364df7f-0ded-4e73-8c6f-bf087c1297d1	pending_driver	pending_driver	t	f	2026-06-14 13:31:28.937+00	2026-06-27 21:31:28.93779+00
01039cda-a570-4dbb-a5fa-8f62eb82f47b	e364df7f-0ded-4e73-8c6f-bf087c1297d1	driver_accepted	driver_accepted	t	f	2026-06-14 14:31:28.937+00	2026-06-27 21:31:28.93779+00
064706f0-91ab-431a-9477-ca9e1818e4a9	e364df7f-0ded-4e73-8c6f-bf087c1297d1	price_pending	price_pending	f	t	2026-06-14 15:31:28.937+00	2026-06-27 21:31:28.93779+00
85c1059b-500f-49d7-b68e-9ccd794d14e8	e364df7f-0ded-4e73-8c6f-bf087c1297d1	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:28.93779+00
7f2bf4da-f02a-4246-9564-fb72d7715f31	e364df7f-0ded-4e73-8c6f-bf087c1297d1	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.93779+00
d07d8800-9484-4631-b7d5-c876ba4c36d9	e364df7f-0ded-4e73-8c6f-bf087c1297d1	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.93779+00
a92086f3-a107-4fce-a197-b76caf065d16	e364df7f-0ded-4e73-8c6f-bf087c1297d1	arriving	arriving	f	f	\N	2026-06-27 21:31:28.93779+00
5f69f1c0-7a64-4aba-be18-d377a3116be7	e364df7f-0ded-4e73-8c6f-bf087c1297d1	delivered	delivered	f	f	\N	2026-06-27 21:31:28.93779+00
14109ec7-4279-41bf-86af-6e628c76d831	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	pending_driver	pending_driver	t	f	2026-06-13 13:31:28.954+00	2026-06-27 21:31:28.955372+00
4c0edffd-b4c3-4595-87a9-f4c14c6e4f2f	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	driver_accepted	driver_accepted	t	f	2026-06-13 14:31:28.954+00	2026-06-27 21:31:28.955372+00
d0c8a262-ac37-4611-8775-95df35252578	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	price_pending	price_pending	t	f	2026-06-13 15:31:28.954+00	2026-06-27 21:31:28.955372+00
050fcc8a-44cb-4785-aad5-9428b01c1832	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	payment_pending	payment_pending	f	t	2026-06-13 16:31:28.954+00	2026-06-27 21:31:28.955372+00
109db481-300c-4ebb-b2dd-2a4fa7248fc8	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	confirmed	confirmed	f	f	\N	2026-06-27 21:31:28.955372+00
86b2c927-637e-4b37-b2ae-4ef9a2bdbab1	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	packed	packed	f	f	\N	2026-06-27 21:31:28.955372+00
48463611-b397-43e3-a408-6aa154ff105e	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.955372+00
40e3cf4c-0d0c-4a18-a55b-5bd932a073be	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	delivered	delivered	f	f	\N	2026-06-27 21:31:28.955372+00
ed9ac6a3-223a-4361-9630-ae9e361d2b49	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	pending_driver	pending_driver	t	f	2026-06-12 13:31:28.977+00	2026-06-27 21:31:28.977697+00
8b8d6b9e-e188-450d-896e-76f33662d221	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	driver_accepted	driver_accepted	t	f	2026-06-12 14:31:28.977+00	2026-06-27 21:31:28.977697+00
ff45fc25-053f-4e68-9175-31138a2e0e23	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	price_pending	price_pending	t	f	2026-06-12 15:31:28.977+00	2026-06-27 21:31:28.977697+00
1cbfa6c2-8c36-4c84-9d73-cb4623279f90	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	payment_pending	payment_pending	t	f	2026-06-12 16:31:28.977+00	2026-06-27 21:31:28.977697+00
758141a3-2023-4a2a-8f52-cb40239e0f28	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	confirmed	confirmed	f	t	2026-06-12 17:31:28.977+00	2026-06-27 21:31:28.977697+00
32c3239c-a73b-450d-99d7-40ce242818de	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	in_transit	in_transit	f	f	\N	2026-06-27 21:31:28.977697+00
5efdbbd2-ae88-4121-92a5-402ecdd840e4	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	arriving	arriving	f	f	\N	2026-06-27 21:31:28.977697+00
8383d7fe-18eb-4255-a129-f3654cadb78b	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	delivered	delivered	f	f	\N	2026-06-27 21:31:28.977697+00
34192997-5ca5-4eb5-8b5c-0acd5faab2d3	47581c1a-11ca-41c6-b09b-b63243cf3147	pending_driver	pending_driver	t	f	2026-06-11 13:31:29.004+00	2026-06-27 21:31:29.004901+00
a9d0af18-ab8f-4c58-b00f-fa4b429ed616	47581c1a-11ca-41c6-b09b-b63243cf3147	driver_accepted	driver_accepted	t	f	2026-06-11 14:31:29.004+00	2026-06-27 21:31:29.004901+00
26734ea0-fa87-4698-a678-8dd841e847e9	47581c1a-11ca-41c6-b09b-b63243cf3147	price_pending	price_pending	t	f	2026-06-11 15:31:29.004+00	2026-06-27 21:31:29.004901+00
72f1d24b-5bac-49a4-8476-f0f0975ae92b	47581c1a-11ca-41c6-b09b-b63243cf3147	payment_pending	payment_pending	t	f	2026-06-11 16:31:29.004+00	2026-06-27 21:31:29.004901+00
6e914e0e-385c-483b-bfa5-915c4e452683	47581c1a-11ca-41c6-b09b-b63243cf3147	confirmed	confirmed	t	f	2026-06-11 17:31:29.004+00	2026-06-27 21:31:29.004901+00
8fc6fb09-8788-41ef-a23d-680000b66ac7	47581c1a-11ca-41c6-b09b-b63243cf3147	in_transit	in_transit	f	t	2026-06-11 18:31:29.004+00	2026-06-27 21:31:29.004901+00
6b0f58bb-c102-4153-8c17-0ce9551f43cd	47581c1a-11ca-41c6-b09b-b63243cf3147	arriving	arriving	f	f	\N	2026-06-27 21:31:29.004901+00
d7a9aa40-5145-4c92-aa6f-c6319e50499f	47581c1a-11ca-41c6-b09b-b63243cf3147	delivered	delivered	f	f	\N	2026-06-27 21:31:29.004901+00
ccf34a06-588d-449c-a2d1-6eaff0ee5911	a7838df3-1844-4456-aa8a-259b49c7b732	pending_driver	pending_driver	t	f	2026-06-09 13:31:29.047+00	2026-06-27 21:31:29.047863+00
6d35f064-9d18-4df3-9ade-57d7f0be3e1e	a7838df3-1844-4456-aa8a-259b49c7b732	driver_accepted	driver_accepted	t	f	2026-06-09 14:31:29.047+00	2026-06-27 21:31:29.047863+00
508b7c19-c865-49aa-87b3-3c73a4321ddc	a7838df3-1844-4456-aa8a-259b49c7b732	price_pending	price_pending	t	f	2026-06-09 15:31:29.047+00	2026-06-27 21:31:29.047863+00
18e4c96f-af2f-47b9-a68a-3fb2932a73a1	a7838df3-1844-4456-aa8a-259b49c7b732	payment_pending	payment_pending	t	f	2026-06-09 16:31:29.047+00	2026-06-27 21:31:29.047863+00
1e59fdcf-af7f-4e96-a3f5-d17bf9f33d7f	a7838df3-1844-4456-aa8a-259b49c7b732	confirmed	confirmed	t	f	2026-06-09 17:31:29.047+00	2026-06-27 21:31:29.047863+00
d8237dd4-dc6d-4eda-9147-ea8313ec02bd	a7838df3-1844-4456-aa8a-259b49c7b732	in_transit	in_transit	t	f	2026-06-09 18:31:29.047+00	2026-06-27 21:31:29.047863+00
4c6564aa-e37f-48f3-a1be-ecb21e486c1a	a7838df3-1844-4456-aa8a-259b49c7b732	arriving	arriving	t	f	2026-06-09 19:31:29.047+00	2026-06-27 21:31:29.047863+00
d92ae10b-d012-4450-9307-d42165b6d08b	a7838df3-1844-4456-aa8a-259b49c7b732	delivered	delivered	f	t	2026-06-09 20:31:29.047+00	2026-06-27 21:31:29.047863+00
19230fa1-ed63-459b-9456-4fac95f8ad47	3f87ca2a-cee4-495b-84ee-d3392620b6ad	pending_driver	pending_driver	t	f	2026-06-08 13:31:29.072+00	2026-06-27 21:31:29.07329+00
7072252b-1437-4bd3-b196-029d1637c7c4	3f87ca2a-cee4-495b-84ee-d3392620b6ad	driver_accepted	driver_accepted	t	f	2026-06-08 14:31:29.072+00	2026-06-27 21:31:29.07329+00
dc9816d1-26ba-4af3-8dd2-bff03db7cd44	3f87ca2a-cee4-495b-84ee-d3392620b6ad	price_pending	price_pending	t	f	2026-06-08 15:31:29.072+00	2026-06-27 21:31:29.07329+00
20fb4f1b-9c2b-41d3-b3aa-20d3230aa579	3f87ca2a-cee4-495b-84ee-d3392620b6ad	payment_pending	payment_pending	t	f	2026-06-08 16:31:29.072+00	2026-06-27 21:31:29.07329+00
8b74eb61-c7c0-4f34-b446-47d2a95b9b80	3f87ca2a-cee4-495b-84ee-d3392620b6ad	confirmed	confirmed	t	f	2026-06-08 17:31:29.072+00	2026-06-27 21:31:29.07329+00
b9b4ceb3-f65e-4217-881c-b7cf7606618a	3f87ca2a-cee4-495b-84ee-d3392620b6ad	packed	packed	t	f	2026-06-08 18:31:29.072+00	2026-06-27 21:31:29.07329+00
6a89771a-6702-4f77-bbae-c50b2b0a8a80	3f87ca2a-cee4-495b-84ee-d3392620b6ad	in_transit	in_transit	t	f	2026-06-08 19:31:29.072+00	2026-06-27 21:31:29.07329+00
04463940-ca51-4c10-80fd-ec8f0e0eb25f	3f87ca2a-cee4-495b-84ee-d3392620b6ad	delivered	delivered	f	t	2026-06-08 20:31:29.072+00	2026-06-27 21:31:29.07329+00
887b5e08-8cdf-480f-87e5-27638e02c191	353db9cc-b002-4c6e-bc7d-8976b378bec6	pending_driver	pending_driver	t	f	2026-06-07 13:31:29.105+00	2026-06-27 21:31:29.105548+00
e5842951-6d35-4029-b9cc-fc0aee009a67	353db9cc-b002-4c6e-bc7d-8976b378bec6	driver_accepted	driver_accepted	t	f	2026-06-07 14:31:29.105+00	2026-06-27 21:31:29.105548+00
f2ae14c0-5c20-481f-961f-fe5ffec7c9a3	353db9cc-b002-4c6e-bc7d-8976b378bec6	price_pending	price_pending	t	f	2026-06-07 15:31:29.105+00	2026-06-27 21:31:29.105548+00
c03395de-ed12-474c-bd55-47022ff5e958	353db9cc-b002-4c6e-bc7d-8976b378bec6	payment_pending	payment_pending	t	f	2026-06-07 16:31:29.105+00	2026-06-27 21:31:29.105548+00
a40948a2-fc41-4636-be68-32c2bb3f0601	353db9cc-b002-4c6e-bc7d-8976b378bec6	confirmed	confirmed	t	f	2026-06-07 17:31:29.105+00	2026-06-27 21:31:29.105548+00
91952e64-5e72-4319-9df9-21050a90ae8d	353db9cc-b002-4c6e-bc7d-8976b378bec6	packed	packed	t	f	2026-06-07 18:31:29.105+00	2026-06-27 21:31:29.105548+00
e25cca19-ddb5-4aed-9825-4132f750a252	353db9cc-b002-4c6e-bc7d-8976b378bec6	in_transit	in_transit	t	f	2026-06-07 19:31:29.105+00	2026-06-27 21:31:29.105548+00
280a9d4f-c20e-475b-a3c7-7b69e062a7b7	353db9cc-b002-4c6e-bc7d-8976b378bec6	delivered	delivered	f	t	2026-06-07 20:31:29.105+00	2026-06-27 21:31:29.105548+00
39d21f65-621b-4462-94d7-6afc61f7cf81	57b45dd0-841c-45db-b88e-6dc5479a759a	pending_driver	pending_driver	f	t	2026-06-05 13:31:29.137+00	2026-06-27 21:31:29.140564+00
fbd73bc2-c4a3-43e1-ac43-730a253bfaef	57b45dd0-841c-45db-b88e-6dc5479a759a	driver_accepted	driver_accepted	f	f	\N	2026-06-27 21:31:29.140564+00
699e55a9-8432-4242-acb8-20004b25c76c	57b45dd0-841c-45db-b88e-6dc5479a759a	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.140564+00
b5e0afe4-c657-49a0-bc17-977a41b9ad20	57b45dd0-841c-45db-b88e-6dc5479a759a	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.140564+00
b658ae06-2d29-4d81-9e0a-9b056ef42a1a	57b45dd0-841c-45db-b88e-6dc5479a759a	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.140564+00
679d34bb-ba8a-4293-bb9d-73af5a26f30d	57b45dd0-841c-45db-b88e-6dc5479a759a	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.140564+00
8f732a59-e428-4f58-b90e-261bd94aa72d	57b45dd0-841c-45db-b88e-6dc5479a759a	arriving	arriving	f	f	\N	2026-06-27 21:31:29.140564+00
15a5fe44-f8fb-4fae-bfc9-9c4defd9f060	57b45dd0-841c-45db-b88e-6dc5479a759a	delivered	delivered	f	f	\N	2026-06-27 21:31:29.140564+00
eff68f90-27bb-46f8-a97a-f319163a9429	9d56cc4f-663b-4658-91a8-139bf206e010	pending_driver	pending_driver	t	f	2026-06-04 13:31:29.154+00	2026-06-27 21:31:29.154566+00
9471c08b-cc3b-4d63-a8f5-dc7dc333e167	9d56cc4f-663b-4658-91a8-139bf206e010	driver_accepted	driver_accepted	f	t	2026-06-04 14:31:29.154+00	2026-06-27 21:31:29.154566+00
15d0f0ac-34fc-474e-ab7f-298e3928b056	9d56cc4f-663b-4658-91a8-139bf206e010	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.154566+00
5330c599-9575-4c25-8d96-e0212a108c30	9d56cc4f-663b-4658-91a8-139bf206e010	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.154566+00
7af76e48-1bf7-462f-b9ae-ee595d113a7d	9d56cc4f-663b-4658-91a8-139bf206e010	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.154566+00
30d3d513-bdc2-4cf3-809f-bcc6ed4fdc01	9d56cc4f-663b-4658-91a8-139bf206e010	packed	packed	f	f	\N	2026-06-27 21:31:29.154566+00
ff287547-31c1-40bd-94da-981eb9882d7a	9d56cc4f-663b-4658-91a8-139bf206e010	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.154566+00
ae627af1-cc1e-46e1-bcf8-9a14ddd6a779	9d56cc4f-663b-4658-91a8-139bf206e010	delivered	delivered	f	f	\N	2026-06-27 21:31:29.154566+00
41eb7ed9-d269-4527-9066-a2465b002fa0	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	pending_driver	pending_driver	t	f	2026-06-03 13:31:29.168+00	2026-06-27 21:31:29.168608+00
3250355c-74a1-4bda-9f36-c114e3487afc	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	driver_accepted	driver_accepted	t	f	2026-06-03 14:31:29.168+00	2026-06-27 21:31:29.168608+00
281f8026-eff7-46b2-9f26-f7f261af963a	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	price_pending	price_pending	f	t	2026-06-03 15:31:29.168+00	2026-06-27 21:31:29.168608+00
754b0887-5e0d-4b54-ad0a-ae5687475eca	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.168608+00
a71e590e-ed8a-4ebd-9a0a-b3d8b6c9828b	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.168608+00
d4ae200a-baff-4c9f-b319-5f4beb47a308	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.168608+00
9d4cf01c-784f-4e07-9298-174489d3141e	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	arriving	arriving	f	f	\N	2026-06-27 21:31:29.168608+00
633c1e2b-40e5-4279-9d05-bea8cc060104	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	delivered	delivered	f	f	\N	2026-06-27 21:31:29.168608+00
2286eac5-1b30-4a5b-8025-d1d208e5ae7b	03064c75-2a97-40d4-9c81-d7d934627e23	pending_driver	pending_driver	t	f	2026-06-02 13:31:29.183+00	2026-06-27 21:31:29.184196+00
cdeecec6-82cc-4052-9278-4cfd6a5cd301	03064c75-2a97-40d4-9c81-d7d934627e23	driver_accepted	driver_accepted	t	f	2026-06-02 14:31:29.183+00	2026-06-27 21:31:29.184196+00
97b88cf1-3e6d-4d31-921e-8f36a00f7486	03064c75-2a97-40d4-9c81-d7d934627e23	price_pending	price_pending	t	f	2026-06-02 15:31:29.183+00	2026-06-27 21:31:29.184196+00
06ccb34e-55d0-4d44-950d-1d1544aee55c	03064c75-2a97-40d4-9c81-d7d934627e23	payment_pending	payment_pending	f	t	2026-06-02 16:31:29.183+00	2026-06-27 21:31:29.184196+00
c9acae82-1939-46d2-a5db-429d74f291ee	03064c75-2a97-40d4-9c81-d7d934627e23	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.184196+00
02527ca1-cc25-4b8f-baae-129e054be54e	03064c75-2a97-40d4-9c81-d7d934627e23	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.184196+00
3bf8f6ca-ce6b-469d-93a9-c85443f9b81e	03064c75-2a97-40d4-9c81-d7d934627e23	arriving	arriving	f	f	\N	2026-06-27 21:31:29.184196+00
fa7ece92-c616-42c9-b4af-953b13d78d06	03064c75-2a97-40d4-9c81-d7d934627e23	delivered	delivered	f	f	\N	2026-06-27 21:31:29.184196+00
634a574d-b89b-4fb2-b3a2-eb1976bc4d8b	d835577d-b74f-44d3-a1ea-a3da2e915d16	pending_driver	pending_driver	t	f	2026-06-01 13:31:29.203+00	2026-06-27 21:31:29.204677+00
a0c0f9f6-dbde-4600-b316-516368126394	d835577d-b74f-44d3-a1ea-a3da2e915d16	driver_accepted	driver_accepted	t	f	2026-06-01 14:31:29.203+00	2026-06-27 21:31:29.204677+00
27fbdc7b-a623-4f98-8f89-a309f4c0399b	d835577d-b74f-44d3-a1ea-a3da2e915d16	price_pending	price_pending	t	f	2026-06-01 15:31:29.203+00	2026-06-27 21:31:29.204677+00
3f16f269-c84f-4040-8943-6782a4e87ff8	d835577d-b74f-44d3-a1ea-a3da2e915d16	payment_pending	payment_pending	t	f	2026-06-01 16:31:29.203+00	2026-06-27 21:31:29.204677+00
81b74e42-793f-4122-bd35-2d07e6fd6c3b	d835577d-b74f-44d3-a1ea-a3da2e915d16	confirmed	confirmed	f	t	2026-06-01 17:31:29.203+00	2026-06-27 21:31:29.204677+00
0188ac85-8fed-4276-b51f-59ff5e614d16	d835577d-b74f-44d3-a1ea-a3da2e915d16	packed	packed	f	f	\N	2026-06-27 21:31:29.204677+00
e39627f3-c6a0-4aa7-b7e5-cd644651f916	d835577d-b74f-44d3-a1ea-a3da2e915d16	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.204677+00
c234d437-6b53-493f-bca2-46b16164d950	d835577d-b74f-44d3-a1ea-a3da2e915d16	delivered	delivered	f	f	\N	2026-06-27 21:31:29.204677+00
cc657871-6c4b-42ed-adfa-dcd60595f39a	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	pending_driver	pending_driver	t	f	2026-05-31 13:31:29.222+00	2026-06-27 21:31:29.223399+00
1994069d-d205-4796-8118-788a21e8fd52	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	driver_accepted	driver_accepted	t	f	2026-05-31 14:31:29.222+00	2026-06-27 21:31:29.223399+00
6e3c24ea-9e11-4335-807a-2191dcb239b5	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	price_pending	price_pending	t	f	2026-05-31 15:31:29.222+00	2026-06-27 21:31:29.223399+00
1db06fd3-7e6a-466d-b42e-867e392d6065	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	payment_pending	payment_pending	t	f	2026-05-31 16:31:29.222+00	2026-06-27 21:31:29.223399+00
6699f9e9-9ad0-4d2e-a183-085075c453bd	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	confirmed	confirmed	t	f	2026-05-31 17:31:29.222+00	2026-06-27 21:31:29.223399+00
c2412e7a-c77b-44ee-96f5-281867473378	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	packed	packed	t	f	2026-05-31 18:31:29.222+00	2026-06-27 21:31:29.223399+00
8fa0901b-eb91-4331-9590-182acd9b18ba	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	in_transit	in_transit	f	t	2026-05-31 19:31:29.222+00	2026-06-27 21:31:29.223399+00
7c34676f-d173-414c-b348-94ddc195b4d5	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	delivered	delivered	f	f	\N	2026-06-27 21:31:29.223399+00
cd2e60ee-c52f-4f20-b8fd-04f51c82e02a	0593469e-ea75-49df-9904-7ee0099a78c2	pending_driver	pending_driver	t	f	2026-05-30 13:31:29.238+00	2026-06-27 21:31:29.239133+00
9ad9d792-2ef8-4519-9a79-d12b1917cfc4	0593469e-ea75-49df-9904-7ee0099a78c2	driver_accepted	driver_accepted	t	f	2026-05-30 14:31:29.238+00	2026-06-27 21:31:29.239133+00
a0334ca1-6b7e-4557-b54a-4c3ff3a6f959	0593469e-ea75-49df-9904-7ee0099a78c2	price_pending	price_pending	t	f	2026-05-30 15:31:29.238+00	2026-06-27 21:31:29.239133+00
15910223-3c08-445a-a29e-a011defba76d	0593469e-ea75-49df-9904-7ee0099a78c2	payment_pending	payment_pending	t	f	2026-05-30 16:31:29.238+00	2026-06-27 21:31:29.239133+00
7fa02a88-8794-4991-82a7-b3fd7e4104de	0593469e-ea75-49df-9904-7ee0099a78c2	confirmed	confirmed	t	f	2026-05-30 17:31:29.238+00	2026-06-27 21:31:29.239133+00
7bb927fe-f127-4307-b59a-0330290cadbf	0593469e-ea75-49df-9904-7ee0099a78c2	in_transit	in_transit	t	f	2026-05-30 18:31:29.238+00	2026-06-27 21:31:29.239133+00
773354b8-9001-4f7e-a086-b64b3ceb4202	0593469e-ea75-49df-9904-7ee0099a78c2	arriving	arriving	f	t	2026-05-30 19:31:29.238+00	2026-06-27 21:31:29.239133+00
126d959d-240d-4d8a-b926-aa4cfdf244d6	0593469e-ea75-49df-9904-7ee0099a78c2	delivered	delivered	f	f	\N	2026-06-27 21:31:29.239133+00
0554b026-3265-485d-b809-237fe32dc2af	9a1133f0-fa50-4f62-8d56-b91a157da1b4	pending_driver	pending_driver	t	f	2026-05-29 13:31:29.261+00	2026-06-27 21:31:29.262157+00
28029a48-6e91-4207-83ef-5f17837416e4	9a1133f0-fa50-4f62-8d56-b91a157da1b4	driver_accepted	driver_accepted	t	f	2026-05-29 14:31:29.261+00	2026-06-27 21:31:29.262157+00
30c798f4-bb93-4b49-9457-0ca139369316	9a1133f0-fa50-4f62-8d56-b91a157da1b4	price_pending	price_pending	t	f	2026-05-29 15:31:29.261+00	2026-06-27 21:31:29.262157+00
19d83bdb-6f9d-45c1-b399-3a53f88c6f9b	9a1133f0-fa50-4f62-8d56-b91a157da1b4	payment_pending	payment_pending	t	f	2026-05-29 16:31:29.261+00	2026-06-27 21:31:29.262157+00
2157d9a3-01a7-430e-9083-b1c704601ebb	9a1133f0-fa50-4f62-8d56-b91a157da1b4	confirmed	confirmed	t	f	2026-05-29 17:31:29.261+00	2026-06-27 21:31:29.262157+00
da401cd4-02b9-466e-80f8-79b5c8a23ce2	9a1133f0-fa50-4f62-8d56-b91a157da1b4	in_transit	in_transit	t	f	2026-05-29 18:31:29.261+00	2026-06-27 21:31:29.262157+00
102d4dd8-d268-4745-9536-bd522b73c2a8	9a1133f0-fa50-4f62-8d56-b91a157da1b4	arriving	arriving	t	f	2026-05-29 19:31:29.261+00	2026-06-27 21:31:29.262157+00
df420196-cedb-4fce-84aa-cac4b8b740a5	9a1133f0-fa50-4f62-8d56-b91a157da1b4	delivered	delivered	f	t	2026-05-29 20:31:29.261+00	2026-06-27 21:31:29.262157+00
9670869a-de4a-42f2-8cdf-8bbe87778e27	3948cc5a-1d66-4051-a709-dc4c70ccd70b	pending_driver	pending_driver	t	f	2026-05-28 13:31:29.281+00	2026-06-27 21:31:29.281802+00
fcae9728-f529-41ce-8d1e-c521a3f102e3	3948cc5a-1d66-4051-a709-dc4c70ccd70b	driver_accepted	driver_accepted	t	f	2026-05-28 14:31:29.281+00	2026-06-27 21:31:29.281802+00
154b5260-854f-4a27-a9a0-596538ffbfa8	3948cc5a-1d66-4051-a709-dc4c70ccd70b	price_pending	price_pending	t	f	2026-05-28 15:31:29.281+00	2026-06-27 21:31:29.281802+00
826c57e0-207b-452d-a12b-927ab30be841	3948cc5a-1d66-4051-a709-dc4c70ccd70b	payment_pending	payment_pending	t	f	2026-05-28 16:31:29.281+00	2026-06-27 21:31:29.281802+00
b95ea03b-5c16-461e-94f7-759f05bb3f5a	3948cc5a-1d66-4051-a709-dc4c70ccd70b	confirmed	confirmed	t	f	2026-05-28 17:31:29.281+00	2026-06-27 21:31:29.281802+00
7d39dd74-a57f-411b-ab84-89e5acf55a0d	3948cc5a-1d66-4051-a709-dc4c70ccd70b	packed	packed	t	f	2026-05-28 18:31:29.281+00	2026-06-27 21:31:29.281802+00
4507c4cd-5c0a-4c9f-944b-b070dd1eea43	3948cc5a-1d66-4051-a709-dc4c70ccd70b	in_transit	in_transit	t	f	2026-05-28 19:31:29.281+00	2026-06-27 21:31:29.281802+00
35386770-5aea-4ca9-a938-dd2d8678a2f4	3948cc5a-1d66-4051-a709-dc4c70ccd70b	delivered	delivered	f	t	2026-05-28 20:31:29.281+00	2026-06-27 21:31:29.281802+00
8d4f55d7-89c1-4b81-853a-13ef8441b500	f22995f3-8822-4cd5-9084-90e155f03a7e	pending_driver	pending_driver	t	f	2026-05-27 13:31:29.304+00	2026-06-27 21:31:29.305007+00
2838f72f-4a98-45b2-bb8c-701ec9db59e2	f22995f3-8822-4cd5-9084-90e155f03a7e	driver_accepted	driver_accepted	t	f	2026-05-27 14:31:29.304+00	2026-06-27 21:31:29.305007+00
824d78fc-fe65-49f4-8bef-a5032742dd24	f22995f3-8822-4cd5-9084-90e155f03a7e	price_pending	price_pending	t	f	2026-05-27 15:31:29.304+00	2026-06-27 21:31:29.305007+00
0314b400-a775-47fe-afe1-28566668f5d3	f22995f3-8822-4cd5-9084-90e155f03a7e	payment_pending	payment_pending	t	f	2026-05-27 16:31:29.304+00	2026-06-27 21:31:29.305007+00
2e7976ca-8395-43c0-b1da-57c8240acc6c	f22995f3-8822-4cd5-9084-90e155f03a7e	confirmed	confirmed	t	f	2026-05-27 17:31:29.304+00	2026-06-27 21:31:29.305007+00
a2351e4a-a043-4995-a8e4-ff12073f8c15	f22995f3-8822-4cd5-9084-90e155f03a7e	in_transit	in_transit	t	f	2026-05-27 18:31:29.304+00	2026-06-27 21:31:29.305007+00
5952bcdc-2b83-41c1-849a-d8171b966f4f	f22995f3-8822-4cd5-9084-90e155f03a7e	arriving	arriving	t	f	2026-05-27 19:31:29.304+00	2026-06-27 21:31:29.305007+00
c059e725-6579-415a-8d3a-20cbe3c3587e	f22995f3-8822-4cd5-9084-90e155f03a7e	delivered	delivered	f	t	2026-05-27 20:31:29.304+00	2026-06-27 21:31:29.305007+00
22fbcefa-e5c1-4977-87a6-ce0fdc1e93de	8523d380-d49a-4d7d-b12c-db1140057a54	pending_driver	pending_driver	f	t	2026-05-25 13:31:29.337+00	2026-06-27 21:31:29.337808+00
760c4daf-ec2c-447d-bd05-e61e0133037a	8523d380-d49a-4d7d-b12c-db1140057a54	driver_accepted	driver_accepted	f	f	\N	2026-06-27 21:31:29.337808+00
cbcf2df5-c2a7-4b4b-95f5-01018c68af02	8523d380-d49a-4d7d-b12c-db1140057a54	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.337808+00
37284bde-9581-4d91-b3ae-7d5bcd6a8c6f	8523d380-d49a-4d7d-b12c-db1140057a54	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.337808+00
890726a1-ab76-4e61-ae0e-b03662b8bd40	8523d380-d49a-4d7d-b12c-db1140057a54	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.337808+00
b9f605d8-e61a-401c-a7ab-83f8ffdd3651	8523d380-d49a-4d7d-b12c-db1140057a54	packed	packed	f	f	\N	2026-06-27 21:31:29.337808+00
61ec3ecc-a1cc-4396-aa27-25e7c02de035	8523d380-d49a-4d7d-b12c-db1140057a54	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.337808+00
2c58b67a-5353-4e65-a474-3d09710d267f	8523d380-d49a-4d7d-b12c-db1140057a54	delivered	delivered	f	f	\N	2026-06-27 21:31:29.337808+00
497f52f2-4a43-4478-8825-a9ced1f478d5	d5546654-ce63-4c8f-aa28-a56e07773f60	pending_driver	pending_driver	t	f	2026-05-24 13:31:29.347+00	2026-06-27 21:31:29.349016+00
6d690c3b-ec90-413d-a9b9-d0b092116872	d5546654-ce63-4c8f-aa28-a56e07773f60	driver_accepted	driver_accepted	f	t	2026-05-24 14:31:29.347+00	2026-06-27 21:31:29.349016+00
bff4b5d6-9f4a-4106-b569-9d4d0e406438	d5546654-ce63-4c8f-aa28-a56e07773f60	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.349016+00
4fdf9efd-77d8-41f2-a5f5-a11b248bfdc8	d5546654-ce63-4c8f-aa28-a56e07773f60	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.349016+00
5fc46a10-3d1c-42f1-9340-1addf05de691	d5546654-ce63-4c8f-aa28-a56e07773f60	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.349016+00
8aeb3e7a-f8a5-4ed5-a007-1434747c96d6	d5546654-ce63-4c8f-aa28-a56e07773f60	packed	packed	f	f	\N	2026-06-27 21:31:29.349016+00
cfa85216-af0e-4a69-b276-1731fc6119d9	d5546654-ce63-4c8f-aa28-a56e07773f60	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.349016+00
8499fc99-a974-40ea-ad80-88c4133e29ab	d5546654-ce63-4c8f-aa28-a56e07773f60	delivered	delivered	f	f	\N	2026-06-27 21:31:29.349016+00
59f0bb04-5f20-4d35-b6f9-3be291bcebc8	e772a749-c553-4569-b2f9-7f3cfa2604d2	pending_driver	pending_driver	t	f	2026-05-23 13:31:29.358+00	2026-06-27 21:31:29.358465+00
d5d8a023-4c64-4ba3-8364-02823b3bc19e	e772a749-c553-4569-b2f9-7f3cfa2604d2	driver_accepted	driver_accepted	t	f	2026-05-23 14:31:29.358+00	2026-06-27 21:31:29.358465+00
999e61d9-f28e-4456-a28c-e301def66997	e772a749-c553-4569-b2f9-7f3cfa2604d2	price_pending	price_pending	f	t	2026-05-23 15:31:29.358+00	2026-06-27 21:31:29.358465+00
6a668c75-b18d-477c-bdec-bd1aa3125ee4	e772a749-c553-4569-b2f9-7f3cfa2604d2	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.358465+00
91acf14f-bccc-41b8-b0b6-1c7a1da51ea7	e772a749-c553-4569-b2f9-7f3cfa2604d2	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.358465+00
759b6454-8914-4c0b-ab54-1270ac6d994c	e772a749-c553-4569-b2f9-7f3cfa2604d2	packed	packed	f	f	\N	2026-06-27 21:31:29.358465+00
04e01878-7f02-466c-a3cc-a24be1b3e1d9	e772a749-c553-4569-b2f9-7f3cfa2604d2	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.358465+00
e821d5da-595e-4b55-b35c-e84a1fe516aa	e772a749-c553-4569-b2f9-7f3cfa2604d2	delivered	delivered	f	f	\N	2026-06-27 21:31:29.358465+00
295cd7d1-e171-4f48-9fbd-49687e85b2b8	ac0e587e-e1e3-44e3-ad2e-b60483723688	pending_driver	pending_driver	t	f	2026-05-22 13:31:29.375+00	2026-06-27 21:31:29.376189+00
ef372a7d-74c0-4c89-bb00-550a8aa5e821	ac0e587e-e1e3-44e3-ad2e-b60483723688	driver_accepted	driver_accepted	t	f	2026-05-22 14:31:29.375+00	2026-06-27 21:31:29.376189+00
3573ec95-b687-4920-84f7-04d1d7bca67b	ac0e587e-e1e3-44e3-ad2e-b60483723688	price_pending	price_pending	t	f	2026-05-22 15:31:29.375+00	2026-06-27 21:31:29.376189+00
7fb7332b-b960-48d6-b764-f35c882093c8	ac0e587e-e1e3-44e3-ad2e-b60483723688	payment_pending	payment_pending	f	t	2026-05-22 16:31:29.375+00	2026-06-27 21:31:29.376189+00
6be58c12-b300-41c7-aee7-27b61f6428ee	ac0e587e-e1e3-44e3-ad2e-b60483723688	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.376189+00
efa5b6b9-f253-478b-b09e-fc5a6a8e3881	ac0e587e-e1e3-44e3-ad2e-b60483723688	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.376189+00
9392278f-6028-4d7a-8589-eb661a4f82bd	ac0e587e-e1e3-44e3-ad2e-b60483723688	arriving	arriving	f	f	\N	2026-06-27 21:31:29.376189+00
87ea54de-bd25-48b3-8f48-a9da36d99bed	ac0e587e-e1e3-44e3-ad2e-b60483723688	delivered	delivered	f	f	\N	2026-06-27 21:31:29.376189+00
522dd9f4-7ba5-4cf9-b717-d610edb27227	a4e32796-ee4d-49d3-a906-89533ff28b8d	pending_driver	pending_driver	t	f	2026-05-21 13:31:29.391+00	2026-06-27 21:31:29.392186+00
b414eeb0-5b10-47be-a2ba-bc5e175bbedd	a4e32796-ee4d-49d3-a906-89533ff28b8d	driver_accepted	driver_accepted	t	f	2026-05-21 14:31:29.391+00	2026-06-27 21:31:29.392186+00
d9344f52-1a0c-4e36-9dd6-43e0323c606c	a4e32796-ee4d-49d3-a906-89533ff28b8d	price_pending	price_pending	t	f	2026-05-21 15:31:29.391+00	2026-06-27 21:31:29.392186+00
4f8790f6-f5d1-4c4b-ab13-bdf6eec10608	a4e32796-ee4d-49d3-a906-89533ff28b8d	payment_pending	payment_pending	t	f	2026-05-21 16:31:29.391+00	2026-06-27 21:31:29.392186+00
141f9128-00c7-4fa8-bb79-6b2e50354c57	a4e32796-ee4d-49d3-a906-89533ff28b8d	confirmed	confirmed	f	t	2026-05-21 17:31:29.391+00	2026-06-27 21:31:29.392186+00
ffc736f4-b224-41ca-b89b-6d5635e00881	a4e32796-ee4d-49d3-a906-89533ff28b8d	packed	packed	f	f	\N	2026-06-27 21:31:29.392186+00
50de1abf-11e3-4a70-8f5f-3b4657ba3cf0	a4e32796-ee4d-49d3-a906-89533ff28b8d	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.392186+00
b2e930aa-dabe-4e42-b453-6e8effed0203	a4e32796-ee4d-49d3-a906-89533ff28b8d	delivered	delivered	f	f	\N	2026-06-27 21:31:29.392186+00
77091f34-397d-4099-9254-2fea2d0bb52d	7019df41-15a5-48e2-9b0e-4e14f136e0d1	pending_driver	pending_driver	t	f	2026-05-20 13:31:29.41+00	2026-06-27 21:31:29.411327+00
33d282be-89eb-4709-a1c1-38dba395ef99	7019df41-15a5-48e2-9b0e-4e14f136e0d1	driver_accepted	driver_accepted	t	f	2026-05-20 14:31:29.41+00	2026-06-27 21:31:29.411327+00
85cee7ed-2874-4336-ad43-40a27a0dc03b	7019df41-15a5-48e2-9b0e-4e14f136e0d1	price_pending	price_pending	t	f	2026-05-20 15:31:29.41+00	2026-06-27 21:31:29.411327+00
4f83fe65-c9ab-43aa-837c-b6ebf8e160da	7019df41-15a5-48e2-9b0e-4e14f136e0d1	payment_pending	payment_pending	t	f	2026-05-20 16:31:29.41+00	2026-06-27 21:31:29.411327+00
bcd732b5-91ec-4e26-8754-fbc6622fc22b	7019df41-15a5-48e2-9b0e-4e14f136e0d1	confirmed	confirmed	t	f	2026-05-20 17:31:29.41+00	2026-06-27 21:31:29.411327+00
5eba04af-da61-4af3-9932-b140d1dc7930	7019df41-15a5-48e2-9b0e-4e14f136e0d1	packed	packed	t	f	2026-05-20 18:31:29.41+00	2026-06-27 21:31:29.411327+00
146b7ab8-cac1-4491-b185-5bf681411cdb	7019df41-15a5-48e2-9b0e-4e14f136e0d1	in_transit	in_transit	f	t	2026-05-20 19:31:29.41+00	2026-06-27 21:31:29.411327+00
a74f3179-6a73-47e8-ba17-1f001a1871f2	7019df41-15a5-48e2-9b0e-4e14f136e0d1	delivered	delivered	f	f	\N	2026-06-27 21:31:29.411327+00
876b176f-8976-46dc-9c56-69aac23577b8	fe691ec6-e048-4176-beda-2ae477c4241d	pending_driver	pending_driver	t	f	2026-05-18 13:31:29.444+00	2026-06-27 21:31:29.444984+00
7721da55-97ca-4aee-ada3-3c7e2379e623	fe691ec6-e048-4176-beda-2ae477c4241d	driver_accepted	driver_accepted	t	f	2026-05-18 14:31:29.444+00	2026-06-27 21:31:29.444984+00
b7c9e805-da76-4053-9976-7952f78b0b06	fe691ec6-e048-4176-beda-2ae477c4241d	price_pending	price_pending	t	f	2026-05-18 15:31:29.444+00	2026-06-27 21:31:29.444984+00
642816dc-67a1-4bb0-b26f-805fab4ea849	fe691ec6-e048-4176-beda-2ae477c4241d	payment_pending	payment_pending	t	f	2026-05-18 16:31:29.444+00	2026-06-27 21:31:29.444984+00
e1a1c1cd-cedc-4ef0-ae95-1e81ec63362f	fe691ec6-e048-4176-beda-2ae477c4241d	confirmed	confirmed	t	f	2026-05-18 17:31:29.444+00	2026-06-27 21:31:29.444984+00
cacf8f12-f083-455e-b15f-90a436b7ba87	fe691ec6-e048-4176-beda-2ae477c4241d	in_transit	in_transit	t	f	2026-05-18 18:31:29.444+00	2026-06-27 21:31:29.444984+00
566c98c5-dd59-403b-94a4-b66acdfaf94b	fe691ec6-e048-4176-beda-2ae477c4241d	arriving	arriving	t	f	2026-05-18 19:31:29.444+00	2026-06-27 21:31:29.444984+00
4801c786-befb-4b8c-b85f-5a9a858fcfb3	fe691ec6-e048-4176-beda-2ae477c4241d	delivered	delivered	f	t	2026-05-18 20:31:29.444+00	2026-06-27 21:31:29.444984+00
ee9a9c30-cb3d-4da9-baf4-7cac1c958249	3e063702-4820-42c0-b26e-ed4e698d6014	pending_driver	pending_driver	t	f	2026-05-17 13:31:29.466+00	2026-06-27 21:31:29.466548+00
eb4dca9c-7a23-4090-8bd6-c84bed3acbbe	3e063702-4820-42c0-b26e-ed4e698d6014	driver_accepted	driver_accepted	t	f	2026-05-17 14:31:29.466+00	2026-06-27 21:31:29.466548+00
45996994-174a-455e-b8ff-83b3f3a98c7e	3e063702-4820-42c0-b26e-ed4e698d6014	price_pending	price_pending	t	f	2026-05-17 15:31:29.466+00	2026-06-27 21:31:29.466548+00
74926644-8db8-40ac-8ffd-fc912da50d0e	3e063702-4820-42c0-b26e-ed4e698d6014	payment_pending	payment_pending	t	f	2026-05-17 16:31:29.466+00	2026-06-27 21:31:29.466548+00
bb7e128b-fc4b-4665-9bf5-4e650bb94f2f	3e063702-4820-42c0-b26e-ed4e698d6014	confirmed	confirmed	t	f	2026-05-17 17:31:29.466+00	2026-06-27 21:31:29.466548+00
b2dcf49f-6bea-4675-a9b3-61d0ff9d3814	3e063702-4820-42c0-b26e-ed4e698d6014	packed	packed	t	f	2026-05-17 18:31:29.466+00	2026-06-27 21:31:29.466548+00
5293bac3-ee49-496a-9323-d365e9a31632	3e063702-4820-42c0-b26e-ed4e698d6014	in_transit	in_transit	t	f	2026-05-17 19:31:29.466+00	2026-06-27 21:31:29.466548+00
a8e98cc0-f7a6-47c7-96a2-8c7c6027e118	3e063702-4820-42c0-b26e-ed4e698d6014	delivered	delivered	f	t	2026-05-17 20:31:29.466+00	2026-06-27 21:31:29.466548+00
0b9da419-e5a4-455b-9cf2-3b5c1bb405f9	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	pending_driver	pending_driver	t	f	2026-05-16 13:31:29.486+00	2026-06-27 21:31:29.487181+00
8ad0ca14-cf1d-45db-ae19-816e4011deb9	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	driver_accepted	driver_accepted	t	f	2026-05-16 14:31:29.486+00	2026-06-27 21:31:29.487181+00
d3894607-bf8d-47e5-9a81-bedf349a4704	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	price_pending	price_pending	t	f	2026-05-16 15:31:29.486+00	2026-06-27 21:31:29.487181+00
0ff787c1-3cec-4a07-97af-2dd2aa073310	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	payment_pending	payment_pending	t	f	2026-05-16 16:31:29.486+00	2026-06-27 21:31:29.487181+00
f02cdab2-8f4a-418a-8476-472429396e99	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	confirmed	confirmed	t	f	2026-05-16 17:31:29.486+00	2026-06-27 21:31:29.487181+00
fd3ac529-c8e5-4c11-9698-e9a58c829482	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	packed	packed	t	f	2026-05-16 18:31:29.486+00	2026-06-27 21:31:29.487181+00
7d757f7a-aada-4199-b6e2-6acb0f3e0b5b	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	in_transit	in_transit	t	f	2026-05-16 19:31:29.486+00	2026-06-27 21:31:29.487181+00
95b09e2e-38a4-4ad1-a9af-f1fe29e1cd07	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	delivered	delivered	f	t	2026-05-16 20:31:29.486+00	2026-06-27 21:31:29.487181+00
43a1232e-8301-4179-bb91-ed6d149f9e35	95a58129-4019-47b5-8565-ac3bde12b24f	pending_driver	pending_driver	f	t	2026-05-14 13:31:29.512+00	2026-06-27 21:31:29.51373+00
8ca77ca9-6250-45a0-ac85-ff0351de3142	95a58129-4019-47b5-8565-ac3bde12b24f	driver_accepted	driver_accepted	f	f	\N	2026-06-27 21:31:29.51373+00
c171def1-5203-49d1-a850-c6db1b82723c	95a58129-4019-47b5-8565-ac3bde12b24f	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.51373+00
66867228-edcc-46fc-88dc-88e51f4f80d6	95a58129-4019-47b5-8565-ac3bde12b24f	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.51373+00
93debe2f-3935-4578-8e22-7581315114d8	95a58129-4019-47b5-8565-ac3bde12b24f	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.51373+00
bbc70932-b12a-4578-b1f1-bc641ba8eb44	95a58129-4019-47b5-8565-ac3bde12b24f	packed	packed	f	f	\N	2026-06-27 21:31:29.51373+00
c0deac3c-d5f0-4dfe-892d-c1fa51f4bd69	95a58129-4019-47b5-8565-ac3bde12b24f	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.51373+00
15c462de-0ffa-429c-aa7f-b9641c928e4b	95a58129-4019-47b5-8565-ac3bde12b24f	delivered	delivered	f	f	\N	2026-06-27 21:31:29.51373+00
fd0116cc-b201-409d-b1f7-2d6458fd2b18	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	pending_driver	pending_driver	t	f	2026-05-13 13:31:29.524+00	2026-06-27 21:31:29.524744+00
67d276cc-8a15-49b6-b332-afa736b619e3	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	driver_accepted	driver_accepted	f	t	2026-05-13 14:31:29.524+00	2026-06-27 21:31:29.524744+00
c7891374-19d2-4b8d-bff1-52d592753952	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	price_pending	price_pending	f	f	\N	2026-06-27 21:31:29.524744+00
7c0bbb88-76fd-4bc8-8e90-8b2dcdf23c07	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.524744+00
603e2b8b-01d8-4459-81ca-50215b0e4521	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.524744+00
b237bf14-d328-4271-8448-d875e02e01c1	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	packed	packed	f	f	\N	2026-06-27 21:31:29.524744+00
7e0a8b27-a91c-466b-a5a8-872b630f1e86	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.524744+00
3e8ab46f-0941-4734-a186-d7bd0becf287	d7d1ac72-1a13-4ba4-85b5-286f76d053f5	delivered	delivered	f	f	\N	2026-06-27 21:31:29.524744+00
567d801d-d5ee-42c8-98ea-19b401d927be	a3e6745c-e533-47dc-8941-f577223b0970	pending_driver	pending_driver	t	f	2026-05-12 13:31:29.536+00	2026-06-27 21:31:29.537418+00
0cd44aa0-44a9-45c3-91f0-87f7100034ff	a3e6745c-e533-47dc-8941-f577223b0970	driver_accepted	driver_accepted	t	f	2026-05-12 14:31:29.536+00	2026-06-27 21:31:29.537418+00
91b5f94f-2c2d-406a-a090-4a1c95a86911	a3e6745c-e533-47dc-8941-f577223b0970	price_pending	price_pending	f	t	2026-05-12 15:31:29.536+00	2026-06-27 21:31:29.537418+00
3778070c-b2e7-443f-94c3-a6afd4ebf3bd	a3e6745c-e533-47dc-8941-f577223b0970	payment_pending	payment_pending	f	f	\N	2026-06-27 21:31:29.537418+00
579efee6-121b-41b5-a10f-f2b16577e97d	a3e6745c-e533-47dc-8941-f577223b0970	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.537418+00
90ce83ce-c648-4ca6-b4fb-d8d3f3357a3d	a3e6745c-e533-47dc-8941-f577223b0970	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.537418+00
f8f62f4b-caba-44a1-9fc7-e0787ed43f0f	a3e6745c-e533-47dc-8941-f577223b0970	arriving	arriving	f	f	\N	2026-06-27 21:31:29.537418+00
26d518b1-0d0c-41cf-81ea-924f3fde9635	a3e6745c-e533-47dc-8941-f577223b0970	delivered	delivered	f	f	\N	2026-06-27 21:31:29.537418+00
7e34bbcf-0e02-4755-98b7-39f84187667a	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	pending_driver	pending_driver	t	f	2026-05-11 13:31:29.551+00	2026-06-27 21:31:29.551824+00
3878b784-dbe5-4416-bce6-00493f0759ca	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	driver_accepted	driver_accepted	t	f	2026-05-11 14:31:29.551+00	2026-06-27 21:31:29.551824+00
95d75eb2-c91a-49c8-913b-f33cc54440d2	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	price_pending	price_pending	t	f	2026-05-11 15:31:29.551+00	2026-06-27 21:31:29.551824+00
8a47132c-ba72-4dc0-830f-ec7b67c37dfd	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	payment_pending	payment_pending	f	t	2026-05-11 16:31:29.551+00	2026-06-27 21:31:29.551824+00
0bdaf583-078b-4430-a1fd-ae939dca5aba	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	confirmed	confirmed	f	f	\N	2026-06-27 21:31:29.551824+00
1fe16776-68f8-4d9e-94a2-b6a2c811cd36	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.551824+00
20f42b57-413f-41b3-85c8-785f6552a103	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	arriving	arriving	f	f	\N	2026-06-27 21:31:29.551824+00
4a8b9848-970b-4c0c-8f7b-3909642f6a37	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	delivered	delivered	f	f	\N	2026-06-27 21:31:29.551824+00
3fd22123-a70d-4061-8ca2-3fc5de5c969d	63c96eb0-3c54-4d6b-a809-e3eff14028f6	pending_driver	pending_driver	t	f	2026-05-10 13:31:29.566+00	2026-06-27 21:31:29.56658+00
54e6e723-27aa-4a26-a2f8-1b3085dedd6c	63c96eb0-3c54-4d6b-a809-e3eff14028f6	driver_accepted	driver_accepted	t	f	2026-05-10 14:31:29.566+00	2026-06-27 21:31:29.56658+00
560244f4-4866-4548-b9e6-573bdf8a24c4	63c96eb0-3c54-4d6b-a809-e3eff14028f6	price_pending	price_pending	t	f	2026-05-10 15:31:29.566+00	2026-06-27 21:31:29.56658+00
824cf23d-a1d1-4f40-8611-d99fc2e6cef7	63c96eb0-3c54-4d6b-a809-e3eff14028f6	payment_pending	payment_pending	t	f	2026-05-10 16:31:29.566+00	2026-06-27 21:31:29.56658+00
72fea4ed-f2c8-43b0-a9a7-6f6985f3d932	63c96eb0-3c54-4d6b-a809-e3eff14028f6	confirmed	confirmed	f	t	2026-05-10 17:31:29.566+00	2026-06-27 21:31:29.56658+00
1c379583-6d12-481c-9431-72aa0e1ae072	63c96eb0-3c54-4d6b-a809-e3eff14028f6	in_transit	in_transit	f	f	\N	2026-06-27 21:31:29.56658+00
817697c3-68c6-4a18-b507-29c02cf3807a	63c96eb0-3c54-4d6b-a809-e3eff14028f6	arriving	arriving	f	f	\N	2026-06-27 21:31:29.56658+00
8e150ca8-f3b2-40e3-a8d0-292f7eb33265	63c96eb0-3c54-4d6b-a809-e3eff14028f6	delivered	delivered	f	f	\N	2026-06-27 21:31:29.56658+00
f06bbe04-6b69-4e27-95d0-147c162c1ac8	47ee6492-0323-4370-a2ce-87f2ab949376	pending_driver	pending_driver	t	f	2026-05-09 13:31:29.58+00	2026-06-27 21:31:29.58097+00
34b6b954-8c4b-4e7d-8e6e-498b3b0e9ba1	47ee6492-0323-4370-a2ce-87f2ab949376	driver_accepted	driver_accepted	t	f	2026-05-09 14:31:29.58+00	2026-06-27 21:31:29.58097+00
81d8c5e7-40de-425b-8ce6-5baea76e5b23	47ee6492-0323-4370-a2ce-87f2ab949376	price_pending	price_pending	t	f	2026-05-09 15:31:29.58+00	2026-06-27 21:31:29.58097+00
7ca8d5d7-8d61-426f-af28-01e89352c747	47ee6492-0323-4370-a2ce-87f2ab949376	payment_pending	payment_pending	t	f	2026-05-09 16:31:29.58+00	2026-06-27 21:31:29.58097+00
3f61ff1a-1e87-486f-ad1b-3746a22ca03c	47ee6492-0323-4370-a2ce-87f2ab949376	confirmed	confirmed	t	f	2026-05-09 17:31:29.58+00	2026-06-27 21:31:29.58097+00
b3f942fb-ff9a-417c-b3df-fdf1a496a4fe	47ee6492-0323-4370-a2ce-87f2ab949376	in_transit	in_transit	f	t	2026-05-09 18:31:29.58+00	2026-06-27 21:31:29.58097+00
2f46c5b2-b215-4389-a27c-318b918e241b	47ee6492-0323-4370-a2ce-87f2ab949376	arriving	arriving	f	f	\N	2026-06-27 21:31:29.58097+00
04956425-83ce-4844-bb0f-06dd1d98bf57	47ee6492-0323-4370-a2ce-87f2ab949376	delivered	delivered	f	f	\N	2026-06-27 21:31:29.58097+00
74b80eea-7bea-4c25-aaf4-e3d4e76f937e	804bbe6b-774b-4a61-9e01-8878d03fe0aa	pending_driver	pending_driver	t	f	2026-05-08 13:31:29.603+00	2026-06-27 21:31:29.603624+00
d316271b-199a-451a-8d50-807c46525e6a	804bbe6b-774b-4a61-9e01-8878d03fe0aa	driver_accepted	driver_accepted	t	f	2026-05-08 14:31:29.603+00	2026-06-27 21:31:29.603624+00
d35b16cc-5a1c-427f-8f7c-db619d78724d	804bbe6b-774b-4a61-9e01-8878d03fe0aa	price_pending	price_pending	t	f	2026-05-08 15:31:29.603+00	2026-06-27 21:31:29.603624+00
3f9302e3-a5d6-493d-ad46-f82c9217d608	804bbe6b-774b-4a61-9e01-8878d03fe0aa	payment_pending	payment_pending	t	f	2026-05-08 16:31:29.603+00	2026-06-27 21:31:29.603624+00
fbf4952e-85af-43b2-9140-971ee85ca540	804bbe6b-774b-4a61-9e01-8878d03fe0aa	confirmed	confirmed	t	f	2026-05-08 17:31:29.603+00	2026-06-27 21:31:29.603624+00
88adddae-66c9-405e-9b1b-c43de4ed773a	804bbe6b-774b-4a61-9e01-8878d03fe0aa	in_transit	in_transit	t	f	2026-05-08 18:31:29.603+00	2026-06-27 21:31:29.603624+00
e9de7b65-df63-4425-8fed-88246edd9cb6	804bbe6b-774b-4a61-9e01-8878d03fe0aa	arriving	arriving	f	t	2026-05-08 19:31:29.603+00	2026-06-27 21:31:29.603624+00
c592a38e-4f61-4194-8c60-ea6f11276b52	804bbe6b-774b-4a61-9e01-8878d03fe0aa	delivered	delivered	f	f	\N	2026-06-27 21:31:29.603624+00
5abe5b1e-a53e-4da9-9cef-8ec8e410620c	150b9e3d-77a8-4ded-92a7-d726e0894f10	pending_driver	pending_driver	t	f	2026-05-07 13:31:29.625+00	2026-06-27 21:31:29.626184+00
008de2c4-a261-4e0a-a56a-cb4adeb27939	150b9e3d-77a8-4ded-92a7-d726e0894f10	driver_accepted	driver_accepted	t	f	2026-05-07 14:31:29.625+00	2026-06-27 21:31:29.626184+00
db386386-f203-4560-ba7b-ebe00faa0b78	150b9e3d-77a8-4ded-92a7-d726e0894f10	price_pending	price_pending	t	f	2026-05-07 15:31:29.625+00	2026-06-27 21:31:29.626184+00
18cf14a9-1752-421b-b3a2-ee79ed3dd2e9	150b9e3d-77a8-4ded-92a7-d726e0894f10	payment_pending	payment_pending	t	f	2026-05-07 16:31:29.625+00	2026-06-27 21:31:29.626184+00
21143352-6b52-4f11-a18e-3da585bff6a8	150b9e3d-77a8-4ded-92a7-d726e0894f10	confirmed	confirmed	t	f	2026-05-07 17:31:29.625+00	2026-06-27 21:31:29.626184+00
6d5f7a62-f288-4fcf-bc7e-12a12be171b5	150b9e3d-77a8-4ded-92a7-d726e0894f10	in_transit	in_transit	t	f	2026-05-07 18:31:29.625+00	2026-06-27 21:31:29.626184+00
3b8e4900-0094-491c-9922-b51adc6a9859	150b9e3d-77a8-4ded-92a7-d726e0894f10	arriving	arriving	t	f	2026-05-07 19:31:29.625+00	2026-06-27 21:31:29.626184+00
18b080f6-a262-4a79-b07a-86dacf933e1d	150b9e3d-77a8-4ded-92a7-d726e0894f10	delivered	delivered	f	t	2026-05-07 20:31:29.625+00	2026-06-27 21:31:29.626184+00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, tracking_code, type, from_governorate, to_governorate, status, customer_id, agent_id, vehicle_type, vehicle_body_type, cargo_type, cargo_description, parcel_size, pickup_location, pickup_address, weight, distance_km, price, commission, net_amount, quote_amount, quote_estimated_days, quote_note, recipient_name, recipient_phone, is_verified_driver, created_at, updated_at) FROM stdin;
30ff5962-bb84-4728-9b78-1a7592f2c172	BR-2024-00100	transport	أمانة العاصمة	الحديدة	pending_driver	d11e300d-ad04-4505-8c93-08814db29210	\N	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	1060	71	\N	\N	\N	\N	\N	\N	\N	\N	f	2026-06-27 21:31:28.687+00	2026-06-27 21:31:28.688278+00
2d27f7e3-c04d-4982-8c72-e14209ab8132	BR-2024-00101	parcel	صنعاء	إب	driver_accepted	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	6416c8eb-3dc9-4667-b043-ff97ddb5e457	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	30	307	\N	\N	\N	\N	\N	\N	منير عبده العواضي	779888999	t	2026-06-26 21:31:28.71+00	2026-06-27 21:31:28.711094+00
5f362125-8f56-478c-8a83-66c8876bfb09	BR-2024-00102	parcel	عدن	ذمار	price_pending	b26d7b32-4349-4b4c-b4d0-293b5d36350b	3221b11c-540c-42a3-91b7-ba388e2011c4	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	8	54	15812	1028	14784	\N	\N	\N	خالد محمد المقطري	777456789	t	2026-06-25 21:31:28.725+00	2026-06-27 21:31:28.726591+00
e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	BR-2024-00103	parcel	تعز	حجة	payment_pending	a45438b7-1346-4cee-b8d6-e73eb569c0a2	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	27	294	7517	489	7028	\N	\N	\N	يوسف علي العمري	773999000	t	2026-06-24 21:31:28.745+00	2026-06-27 21:31:28.747145+00
e8d78110-18b1-4fa1-819e-22754d843206	BR-2024-00104	transport	حضرموت	المهرة	confirmed	fd17baec-b070-4e07-9a56-60660c72c9ef	1450001c-ef41-4838-856d-46a66aaafdaf	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	741	205	13037	847	12190	\N	\N	\N	\N	\N	t	2026-06-23 21:31:28.764+00	2026-06-27 21:31:28.765519+00
5ccded14-fb82-4927-9032-320be5450ab3	BR-2024-00105	transport	الحديدة	شبوة	in_transit	ce707c70-c146-4f18-a5d4-07d54aea57b1	0000d1ac-46ea-4d18-8b5e-854d04a8f797	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	987	203	7915	514	7401	\N	\N	\N	\N	\N	t	2026-06-22 21:31:28.789+00	2026-06-27 21:31:28.790421+00
e67ad9de-eb6c-4a51-92be-aaa08f849894	BR-2024-00106	transport	إب	مأرب	arriving	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	64b576d4-9eed-4bac-b5ba-b3441cd8a534	medium_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	1560	151	12890	838	12052	\N	\N	\N	\N	\N	t	2026-06-21 21:31:28.814+00	2026-06-27 21:31:28.815634+00
71c0dfb7-961b-4538-ad5a-91e38666d2db	BR-2024-00107	parcel	ذمار	الجوف	delivered	66e2c149-ff81-4253-b657-045f6e4237bf	8427c3cb-8ea4-4167-a713-48b82536027a	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	23	270	14908	969	13939	\N	\N	\N	رضا محمد بامحمد	771222333	t	2026-06-20 21:31:28.833+00	2026-06-27 21:31:28.83454+00
d7e9d04b-b537-4a1c-afea-e9e433d75075	BR-2024-00108	parcel	حجة	لحج	delivered	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	630fd975-b87a-42fc-9365-f65d86365f54	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	1	330	14099	916	13183	\N	\N	\N	سالم عبدالعزيز العمودي	773777888	t	2026-06-19 21:31:28.858+00	2026-06-27 21:31:28.85903+00
fb0673bb-be39-42d9-9c9a-5b09af2406fd	BR-2024-00109	transport	المهرة	أبين	delivered	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	c92bc812-acc4-4125-9bc1-6e38a623859b	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	1695	161	14588	948	13640	\N	\N	\N	\N	\N	f	2026-06-18 21:31:28.88+00	2026-06-27 21:31:28.880865+00
86f8e194-7e7d-4a57-ba3d-208da353da26	BR-2024-00110	parcel	شبوة	البيضاء	cancelled	546d891d-6dd5-4e2f-b43e-84a62eb846bc	\N	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	3	124	\N	\N	\N	\N	\N	\N	عمر عبدالله الحمدي	775111222	f	2026-06-17 21:31:28.902+00	2026-06-27 21:31:28.902663+00
9df9a295-4684-49ff-b304-967c7f6b284f	BR-2024-00111	parcel	مأرب	الضالع	pending_driver	2c80b043-875f-4e0c-89ae-a57bd1d6df07	\N	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	2	348	\N	\N	\N	\N	\N	\N	جمال أحمد الرئيسي	778001122	f	2026-06-16 21:31:28.909+00	2026-06-27 21:31:28.910475+00
eb807837-7e7d-4bfb-87d1-3841e002e14b	BR-2024-00112	transport	الجوف	ريمة	driver_accepted	54069187-ee9b-4a64-8d41-21ceec0821fc	a577b0c0-3663-4b81-8609-cdb5eaee92d7	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	545	251	\N	\N	\N	\N	\N	\N	\N	\N	t	2026-06-15 21:31:28.92+00	2026-06-27 21:31:28.92093+00
e364df7f-0ded-4e73-8c6f-bf087c1297d1	BR-2024-00113	transport	لحج	المحويت	price_pending	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	6416c8eb-3dc9-4667-b043-ff97ddb5e457	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	607	235	6427	418	6009	\N	\N	\N	\N	\N	t	2026-06-14 21:31:28.931+00	2026-06-27 21:31:28.932384+00
1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	BR-2024-00114	parcel	أبين	عمران	payment_pending	d11e300d-ad04-4505-8c93-08814db29210	3221b11c-540c-42a3-91b7-ba388e2011c4	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	19	233	10812	703	10109	\N	\N	\N	صالح محمد العيسائي	779888999	t	2026-06-13 21:31:28.947+00	2026-06-27 21:31:28.9482+00
e8bce2ee-9eee-4dfe-b649-ea01369fffc9	BR-2024-00115	transport	البيضاء	صعدة	confirmed	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	pickup	open	building_materials	حديد ومواد بناء	\N	\N	\N	368	154	4129	268	3861	\N	\N	\N	\N	\N	t	2026-06-12 21:31:28.97+00	2026-06-27 21:31:28.972141+00
47581c1a-11ca-41c6-b09b-b63243cf3147	BR-2024-00116	transport	الضالع	أمانة العاصمة	in_transit	b26d7b32-4349-4b4c-b4d0-293b5d36350b	1450001c-ef41-4838-856d-46a66aaafdaf	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	857	241	4220	274	3946	\N	\N	\N	\N	\N	t	2026-06-11 21:31:28.994+00	2026-06-27 21:31:28.997689+00
12fdb337-149d-457e-8686-5fcca3991d64	BR-2024-00117	parcel	ريمة	صنعاء	arriving	a45438b7-1346-4cee-b8d6-e73eb569c0a2	0000d1ac-46ea-4d18-8b5e-854d04a8f797	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	10	291	3619	235	3384	\N	\N	\N	جمال أحمد الرئيسي	776445566	t	2026-06-10 21:31:29.02+00	2026-06-27 21:31:29.021211+00
a7838df3-1844-4456-aa8a-259b49c7b732	BR-2024-00118	transport	المحويت	عدن	delivered	fd17baec-b070-4e07-9a56-60660c72c9ef	64b576d4-9eed-4bac-b5ba-b3441cd8a534	medium_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	502	302	4295	279	4016	\N	\N	\N	\N	\N	t	2026-06-09 21:31:29.04+00	2026-06-27 21:31:29.041313+00
3f87ca2a-cee4-495b-84ee-d3392620b6ad	BR-2024-00119	parcel	عمران	تعز	delivered	ce707c70-c146-4f18-a5d4-07d54aea57b1	8427c3cb-8ea4-4167-a713-48b82536027a	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	22	330	16912	1099	15813	\N	\N	\N	أحمد علي الشرجبي	770444555	t	2026-06-08 21:31:29.066+00	2026-06-27 21:31:29.067337+00
353db9cc-b002-4c6e-bc7d-8976b378bec6	BR-2024-00120	parcel	صعدة	حضرموت	delivered	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	630fd975-b87a-42fc-9365-f65d86365f54	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	25	297	3671	239	3432	\N	\N	\N	أحمد علي الشرجبي	777345678	t	2026-06-07 21:31:29.098+00	2026-06-27 21:31:29.099422+00
c2f226fe-ee6f-43b1-89e4-d149ed44e9e5	BR-2024-00121	transport	أمانة العاصمة	الحديدة	cancelled	66e2c149-ff81-4253-b657-045f6e4237bf	\N	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	911	250	\N	\N	\N	\N	\N	\N	\N	\N	f	2026-06-06 21:31:29.124+00	2026-06-27 21:31:29.124996+00
57b45dd0-841c-45db-b88e-6dc5479a759a	BR-2024-00122	transport	صنعاء	إب	pending_driver	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	\N	medium_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	650	288	\N	\N	\N	\N	\N	\N	\N	\N	f	2026-06-05 21:31:29.131+00	2026-06-27 21:31:29.132764+00
9d56cc4f-663b-4658-91a8-139bf206e010	BR-2024-00123	parcel	عدن	ذمار	driver_accepted	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	37ff8e7b-252e-46c7-82b6-9f57dd01ec58	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	15	149	\N	\N	\N	\N	\N	\N	عمر عبدالله الحمدي	776445566	f	2026-06-04 21:31:29.148+00	2026-06-27 21:31:29.148917+00
5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	BR-2024-00124	transport	تعز	حجة	price_pending	546d891d-6dd5-4e2f-b43e-84a62eb846bc	a577b0c0-3663-4b81-8609-cdb5eaee92d7	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	808	167	15523	1009	14514	\N	\N	\N	\N	\N	t	2026-06-03 21:31:29.159+00	2026-06-27 21:31:29.160601+00
03064c75-2a97-40d4-9c81-d7d934627e23	BR-2024-00125	transport	حضرموت	المهرة	payment_pending	2c80b043-875f-4e0c-89ae-a57bd1d6df07	6416c8eb-3dc9-4667-b043-ff97ddb5e457	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	719	125	3538	230	3308	\N	\N	\N	\N	\N	t	2026-06-02 21:31:29.177+00	2026-06-27 21:31:29.178635+00
d835577d-b74f-44d3-a1ea-a3da2e915d16	BR-2024-00126	parcel	الحديدة	شبوة	confirmed	54069187-ee9b-4a64-8d41-21ceec0821fc	3221b11c-540c-42a3-91b7-ba388e2011c4	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	24	296	9166	596	8570	\N	\N	\N	مصطفى علي الوصابي	777223344	t	2026-06-01 21:31:29.196+00	2026-06-27 21:31:29.19749+00
5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	BR-2024-00127	parcel	إب	مأرب	in_transit	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	16	58	4082	265	3817	\N	\N	\N	فيصل حمود القحطاني	770666777	t	2026-05-31 21:31:29.216+00	2026-06-27 21:31:29.217286+00
0593469e-ea75-49df-9904-7ee0099a78c2	BR-2024-00128	transport	ذمار	الجوف	arriving	d11e300d-ad04-4505-8c93-08814db29210	1450001c-ef41-4838-856d-46a66aaafdaf	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	1270	339	9235	600	8635	\N	\N	\N	\N	\N	t	2026-05-30 21:31:29.233+00	2026-06-27 21:31:29.234245+00
9a1133f0-fa50-4f62-8d56-b91a157da1b4	BR-2024-00129	transport	حجة	لحج	delivered	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	0000d1ac-46ea-4d18-8b5e-854d04a8f797	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	603	128	5116	333	4783	\N	\N	\N	\N	\N	t	2026-05-29 21:31:29.256+00	2026-06-27 21:31:29.257037+00
3948cc5a-1d66-4051-a709-dc4c70ccd70b	BR-2024-00130	parcel	المهرة	أبين	delivered	b26d7b32-4349-4b4c-b4d0-293b5d36350b	64b576d4-9eed-4bac-b5ba-b3441cd8a534	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	26	109	9208	599	8609	\N	\N	\N	خالد محمد المقطري	777223344	t	2026-05-28 21:31:29.276+00	2026-06-27 21:31:29.277138+00
f22995f3-8822-4cd5-9084-90e155f03a7e	BR-2024-00131	transport	شبوة	البيضاء	delivered	a45438b7-1346-4cee-b8d6-e73eb569c0a2	8427c3cb-8ea4-4167-a713-48b82536027a	pickup	open	building_materials	حديد ومواد بناء	\N	\N	\N	1668	182	14418	937	13481	\N	\N	\N	\N	\N	t	2026-05-27 21:31:29.298+00	2026-06-27 21:31:29.298927+00
69f8e3fd-ea4d-4b1f-8c4f-48378e61e4c0	BR-2024-00132	parcel	مأرب	الضالع	cancelled	fd17baec-b070-4e07-9a56-60660c72c9ef	\N	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	9	218	\N	\N	\N	\N	\N	\N	محمد حسين القيسي	771222333	f	2026-05-26 21:31:29.319+00	2026-06-27 21:31:29.320292+00
8523d380-d49a-4d7d-b12c-db1140057a54	BR-2024-00133	parcel	الجوف	ريمة	pending_driver	ce707c70-c146-4f18-a5d4-07d54aea57b1	\N	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	1	60	\N	\N	\N	\N	\N	\N	مصطفى علي الوصابي	770444555	f	2026-05-25 21:31:29.332+00	2026-06-27 21:31:29.332536+00
d5546654-ce63-4c8f-aa28-a56e07773f60	BR-2024-00134	parcel	لحج	المحويت	driver_accepted	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	bd611816-85ee-47d4-969e-4ba7e62b2dda	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	12	349	\N	\N	\N	\N	\N	\N	عبدالله أحمد الزبيدي	778001122	f	2026-05-24 21:31:29.342+00	2026-06-27 21:31:29.343087+00
e772a749-c553-4569-b2f9-7f3cfa2604d2	BR-2024-00135	parcel	أبين	عمران	price_pending	66e2c149-ff81-4253-b657-045f6e4237bf	37ff8e7b-252e-46c7-82b6-9f57dd01ec58	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	20	77	12300	800	11500	\N	\N	\N	محمد حسين القيسي	777234567	f	2026-05-23 21:31:29.353+00	2026-06-27 21:31:29.353652+00
ac0e587e-e1e3-44e3-ad2e-b60483723688	BR-2024-00136	transport	البيضاء	صعدة	payment_pending	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	a577b0c0-3663-4b81-8609-cdb5eaee92d7	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	1586	120	6630	431	6199	\N	\N	\N	\N	\N	t	2026-05-22 21:31:29.369+00	2026-06-27 21:31:29.37043+00
a4e32796-ee4d-49d3-a906-89533ff28b8d	BR-2024-00137	parcel	الضالع	أمانة العاصمة	confirmed	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	6416c8eb-3dc9-4667-b043-ff97ddb5e457	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	6	117	11429	743	10686	\N	\N	\N	إبراهيم حسن السياغي	771000111	t	2026-05-21 21:31:29.386+00	2026-06-27 21:31:29.386936+00
7019df41-15a5-48e2-9b0e-4e14f136e0d1	BR-2024-00138	parcel	ريمة	صنعاء	in_transit	546d891d-6dd5-4e2f-b43e-84a62eb846bc	3221b11c-540c-42a3-91b7-ba388e2011c4	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	10	338	15929	1035	14894	\N	\N	\N	منير عبده العواضي	776445566	t	2026-05-20 21:31:29.405+00	2026-06-27 21:31:29.406504+00
54b7808e-19cd-49e7-b780-7de5059a37bb	BR-2024-00139	parcel	المحويت	عدن	arriving	2c80b043-875f-4e0c-89ae-a57bd1d6df07	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	27	240	2522	164	2358	\N	\N	\N	محمد حسين القيسي	770666777	t	2026-05-19 21:31:29.424+00	2026-06-27 21:31:29.424692+00
fe691ec6-e048-4176-beda-2ae477c4241d	BR-2024-00140	transport	عمران	تعز	delivered	54069187-ee9b-4a64-8d41-21ceec0821fc	1450001c-ef41-4838-856d-46a66aaafdaf	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	1129	124	8676	564	8112	\N	\N	\N	\N	\N	t	2026-05-18 21:31:29.437+00	2026-06-27 21:31:29.438512+00
3e063702-4820-42c0-b26e-ed4e698d6014	BR-2024-00141	parcel	صعدة	حضرموت	delivered	fecfeb9a-e0c5-45ba-96b6-42f2a045fa33	0000d1ac-46ea-4d18-8b5e-854d04a8f797	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	19	51	2778	181	2597	\N	\N	\N	طارق محمود الأهنومي	775555666	t	2026-05-17 21:31:29.461+00	2026-06-27 21:31:29.461538+00
1bd01cf1-4323-43d7-9e30-7ccff4f02e29	BR-2024-00142	parcel	أمانة العاصمة	الحديدة	delivered	d11e300d-ad04-4505-8c93-08814db29210	64b576d4-9eed-4bac-b5ba-b3441cd8a534	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	16	71	16256	1057	15199	\N	\N	\N	يوسف علي العمري	777345678	t	2026-05-16 21:31:29.481+00	2026-06-27 21:31:29.482341+00
0746fa65-0672-4e81-9ecd-4ee8aadc7d3d	BR-2024-00143	transport	صنعاء	إب	cancelled	7c6cfef8-cdd4-4b84-ad5c-e7799d567638	\N	pickup	open	building_materials	حديد ومواد بناء	\N	\N	\N	848	55	\N	\N	\N	\N	\N	\N	\N	\N	f	2026-05-15 21:31:29.5+00	2026-06-27 21:31:29.501144+00
95a58129-4019-47b5-8565-ac3bde12b24f	BR-2024-00144	parcel	عدن	ذمار	pending_driver	b26d7b32-4349-4b4c-b4d0-293b5d36350b	\N	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	8	50	\N	\N	\N	\N	\N	\N	إبراهيم حسن السياغي	775111222	f	2026-05-14 21:31:29.508+00	2026-06-27 21:31:29.508494+00
d7d1ac72-1a13-4ba4-85b5-286f76d053f5	BR-2024-00145	parcel	تعز	حجة	driver_accepted	a45438b7-1346-4cee-b8d6-e73eb569c0a2	c92bc812-acc4-4125-9bc1-6e38a623859b	\N	\N	\N	ملابس وأغراض شخصية	medium_carton	hada_office	\N	5	316	\N	\N	\N	\N	\N	\N	فيصل حمود القحطاني	777234567	f	2026-05-13 21:31:29.519+00	2026-06-27 21:31:29.519679+00
a3e6745c-e533-47dc-8941-f577223b0970	BR-2024-00146	transport	حضرموت	المهرة	price_pending	fd17baec-b070-4e07-9a56-60660c72c9ef	bd611816-85ee-47d4-969e-4ba7e62b2dda	medium_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	767	223	3910	254	3656	\N	\N	\N	\N	\N	f	2026-05-12 21:31:29.531+00	2026-06-27 21:31:29.531811+00
8e604c03-a3d4-4e7c-8d83-9a02e09872ee	BR-2024-00147	transport	الحديدة	شبوة	payment_pending	ce707c70-c146-4f18-a5d4-07d54aea57b1	37ff8e7b-252e-46c7-82b6-9f57dd01ec58	pickup	open	building_materials	حديد ومواد بناء	\N	\N	\N	745	217	11894	773	11121	\N	\N	\N	\N	\N	f	2026-05-11 21:31:29.546+00	2026-06-27 21:31:29.547008+00
63c96eb0-3c54-4d6b-a809-e3eff14028f6	BR-2024-00148	transport	إب	مأرب	confirmed	5b9002e4-96f6-4caf-bc12-2d3e97c06be0	a577b0c0-3663-4b81-8609-cdb5eaee92d7	trailer	open	building_materials	حديد ومواد بناء	\N	\N	\N	752	341	2305	150	2155	\N	\N	\N	\N	\N	t	2026-05-10 21:31:29.56+00	2026-06-27 21:31:29.561384+00
47ee6492-0323-4370-a2ce-87f2ab949376	BR-2024-00149	transport	ذمار	الجوف	in_transit	66e2c149-ff81-4253-b657-045f6e4237bf	6416c8eb-3dc9-4667-b043-ff97ddb5e457	large_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	1173	281	5993	390	5603	\N	\N	\N	\N	\N	t	2026-05-09 21:31:29.575+00	2026-06-27 21:31:29.575826+00
804bbe6b-774b-4a61-9e01-8878d03fe0aa	BR-2024-00150	transport	حجة	لحج	arriving	57e6a87e-01d9-4140-bf1d-1be4f66a7d08	3221b11c-540c-42a3-91b7-ba388e2011c4	medium_truck	open	building_materials	حديد ومواد بناء	\N	\N	\N	1448	227	11617	755	10862	\N	\N	\N	\N	\N	t	2026-05-08 21:31:29.594+00	2026-06-27 21:31:29.598607+00
150b9e3d-77a8-4ded-92a7-d726e0894f10	BR-2024-00151	transport	المهرة	أبين	delivered	1c6243cf-894e-4f7f-8dc8-6dd5fd666cda	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	pickup	open	building_materials	حديد ومواد بناء	\N	\N	\N	458	57	14890	968	13922	\N	\N	\N	\N	\N	t	2026-05-07 21:31:29.62+00	2026-06-27 21:31:29.620966+00
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payments (id, order_id, status, method, transaction_id, amount, commission, net_amount, receipt_url, notes, paid_at, created_at, updated_at) FROM stdin;
f1ecab9f-b257-4742-aa13-82154ad6351e	5f362125-8f56-478c-8a83-66c8876bfb09	pending	\N	\N	15812	1028	14784	\N	\N	\N	2026-06-27 21:31:28.73743+00	2026-06-27 21:31:28.73743+00
5669c24b-c5b5-4101-b90e-2086e375c684	e8b26aec-000e-44cc-a8b1-1a7a59d42bd2	pending	\N	\N	7517	489	7028	\N	\N	\N	2026-06-27 21:31:28.75714+00	2026-06-27 21:31:28.75714+00
4e90b51a-e6d3-4672-9cfc-9b1b4a67ed47	e8d78110-18b1-4fa1-819e-22754d843206	paid	jeeb	TXN-662634	13037	847	12190	\N	\N	2026-06-23 15:31:28.775+00	2026-06-27 21:31:28.775587+00	2026-06-27 21:31:28.775587+00
65c176f4-0a8c-41f6-b587-6146d23c7799	5ccded14-fb82-4927-9032-320be5450ab3	under_review	\N	\N	7915	514	7401	\N	\N	\N	2026-06-27 21:31:28.80177+00	2026-06-27 21:31:28.80177+00
2242cfae-a5ca-4405-9b18-aff4d0f48e71	e67ad9de-eb6c-4a51-92be-aaa08f849894	under_review	\N	\N	12890	838	12052	\N	\N	\N	2026-06-27 21:31:28.825719+00	2026-06-27 21:31:28.825719+00
77800dff-fa02-4fb7-9c63-48581b780e9d	71c0dfb7-961b-4538-ad5a-91e38666d2db	paid	cash	TXN-890592	14908	969	13939	\N	\N	2026-06-20 17:31:28.843+00	2026-06-27 21:31:28.844013+00	2026-06-27 21:31:28.844013+00
13b580f6-137a-47eb-8e95-b9efc94c5b7b	d7e9d04b-b537-4a1c-afea-e9e433d75075	paid	bank_light	TXN-825998	14099	916	13183	\N	\N	2026-06-19 17:31:28.867+00	2026-06-27 21:31:28.867676+00	2026-06-27 21:31:28.867676+00
b067f1ff-e15b-4f25-b42d-8b0dc91e5b1a	fb0673bb-be39-42d9-9c9a-5b09af2406fd	paid	jeeb	TXN-825544	14588	948	13640	\N	\N	2026-06-18 17:31:28.889+00	2026-06-27 21:31:28.889975+00	2026-06-27 21:31:28.889975+00
021514ee-ef44-499e-a741-d8fcf44fb403	e364df7f-0ded-4e73-8c6f-bf087c1297d1	pending	\N	\N	6427	418	6009	\N	\N	\N	2026-06-27 21:31:28.940561+00	2026-06-27 21:31:28.940561+00
5cb83b33-9437-4439-97c0-b7b0b49fa490	1e5bcb2f-5a6f-4e73-bad2-c3ddc0c061b1	pending	\N	\N	10812	703	10109	\N	\N	\N	2026-06-27 21:31:28.960662+00	2026-06-27 21:31:28.960662+00
333783bd-813b-47d5-9758-e43f237e52b6	e8bce2ee-9eee-4dfe-b649-ea01369fffc9	pending	\N	\N	4129	268	3861	\N	\N	\N	2026-06-27 21:31:28.980629+00	2026-06-27 21:31:28.980629+00
0cc75504-a3c7-4fba-a630-1ba52252f7bd	47581c1a-11ca-41c6-b09b-b63243cf3147	paid	jeeb	TXN-983076	4220	274	3946	\N	\N	2026-06-11 15:31:29.007+00	2026-06-27 21:31:29.007656+00	2026-06-27 21:31:29.007656+00
511852f2-aa71-4ba5-8c1b-e6a4759cd0ef	12fdb337-149d-457e-8686-5fcca3991d64	paid	bank_light	TXN-986005	3619	235	3384	\N	\N	2026-06-10 15:31:29.026+00	2026-06-27 21:31:29.027487+00	2026-06-27 21:31:29.027487+00
7d5ddb22-f0b9-4eb4-9823-1bb6ea178b8c	a7838df3-1844-4456-aa8a-259b49c7b732	paid	bank_light	TXN-874064	4295	279	4016	\N	\N	2026-06-09 17:31:29.053+00	2026-06-27 21:31:29.053996+00	2026-06-27 21:31:29.053996+00
b12a7cad-5feb-4e9c-bf47-3d2caa07a620	3f87ca2a-cee4-495b-84ee-d3392620b6ad	paid	mobile_money	TXN-655496	16912	1099	15813	\N	\N	2026-06-08 17:31:29.076+00	2026-06-27 21:31:29.076497+00	2026-06-27 21:31:29.076497+00
f0966f42-520f-4812-982a-7dea56d0500e	353db9cc-b002-4c6e-bc7d-8976b378bec6	paid	jeeb	TXN-641082	3671	239	3432	\N	\N	2026-06-07 17:31:29.108+00	2026-06-27 21:31:29.108735+00	2026-06-27 21:31:29.108735+00
65b6a920-464e-493f-a43e-68b453dc3409	5f5db78c-08f5-4bf8-9bf3-2cbff1a8ce11	pending	\N	\N	15523	1009	14514	\N	\N	\N	2026-06-27 21:31:29.171063+00	2026-06-27 21:31:29.171063+00
e57ff3bd-fd74-49c3-bbed-4071d0e043cc	03064c75-2a97-40d4-9c81-d7d934627e23	pending	\N	\N	3538	230	3308	\N	\N	\N	2026-06-27 21:31:29.186679+00	2026-06-27 21:31:29.186679+00
69cce9c1-029d-4220-bac5-899ebce917c0	d835577d-b74f-44d3-a1ea-a3da2e915d16	under_review	\N	\N	9166	596	8570	\N	\N	\N	2026-06-27 21:31:29.207971+00	2026-06-27 21:31:29.207971+00
eeebf98e-b54c-409a-a161-6682ec2e9cfa	5d2c8124-7153-4bb1-86b0-3f2ce7fc8551	under_review	\N	\N	4082	265	3817	\N	\N	\N	2026-06-27 21:31:29.22573+00	2026-06-27 21:31:29.22573+00
dc5b8ccc-ca5c-406a-97df-8937fd9396ff	0593469e-ea75-49df-9904-7ee0099a78c2	paid	one_cash	TXN-351688	9235	600	8635	\N	\N	2026-05-30 15:31:29.241+00	2026-06-27 21:31:29.241869+00	2026-06-27 21:31:29.241869+00
71cd52c1-a861-4092-88a5-52805e31369d	9a1133f0-fa50-4f62-8d56-b91a157da1b4	paid	cash	TXN-347052	5116	333	4783	\N	\N	2026-05-29 17:31:29.264+00	2026-06-27 21:31:29.264884+00	2026-06-27 21:31:29.264884+00
d60e9995-885e-48fa-a896-52925f6c5dd7	3948cc5a-1d66-4051-a709-dc4c70ccd70b	paid	bank_light	TXN-429339	9208	599	8609	\N	\N	2026-05-28 17:31:29.283+00	2026-06-27 21:31:29.284483+00	2026-06-27 21:31:29.284483+00
1de4a29c-659b-40d3-b970-9fa43520e351	f22995f3-8822-4cd5-9084-90e155f03a7e	paid	bank_light	TXN-590148	14418	937	13481	\N	\N	2026-05-27 17:31:29.307+00	2026-06-27 21:31:29.307472+00	2026-06-27 21:31:29.307472+00
c6109871-8f25-451b-a64f-ed52c44d1918	e772a749-c553-4569-b2f9-7f3cfa2604d2	pending	\N	\N	12300	800	11500	\N	\N	\N	2026-06-27 21:31:29.361196+00	2026-06-27 21:31:29.361196+00
508ecc1e-b082-4f0a-b533-2e1db88d4764	ac0e587e-e1e3-44e3-ad2e-b60483723688	pending	\N	\N	6630	431	6199	\N	\N	\N	2026-06-27 21:31:29.379382+00	2026-06-27 21:31:29.379382+00
957242e3-9260-4de8-a6d4-a42f2610dd81	a4e32796-ee4d-49d3-a906-89533ff28b8d	paid	mobile_money	TXN-643781	11429	743	10686	\N	\N	2026-05-21 15:31:29.394+00	2026-06-27 21:31:29.394803+00	2026-06-27 21:31:29.394803+00
85fe7a0e-2564-480c-93aa-1c9f641f1671	7019df41-15a5-48e2-9b0e-4e14f136e0d1	under_review	\N	\N	15929	1035	14894	\N	\N	\N	2026-06-27 21:31:29.413987+00	2026-06-27 21:31:29.413987+00
fb0edd2b-4cf7-4d4b-b94a-34e2f2362aca	54b7808e-19cd-49e7-b780-7de5059a37bb	pending	\N	\N	2522	164	2358	\N	\N	\N	2026-06-27 21:31:29.431021+00	2026-06-27 21:31:29.431021+00
a895686f-2139-490a-870c-1e16975a2369	fe691ec6-e048-4176-beda-2ae477c4241d	paid	mobile_money	TXN-350548	8676	564	8112	\N	\N	2026-05-18 17:31:29.447+00	2026-06-27 21:31:29.447318+00	2026-06-27 21:31:29.447318+00
d3e612a0-6e21-4c2f-8dba-65c821788270	3e063702-4820-42c0-b26e-ed4e698d6014	paid	flooss	TXN-840255	2778	181	2597	\N	\N	2026-05-17 17:31:29.468+00	2026-06-27 21:31:29.469044+00	2026-06-27 21:31:29.469044+00
c2288617-9b6f-4377-8fcd-d9fea3d3003d	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	paid	mobile_money	TXN-398393	16256	1057	15199	\N	\N	2026-05-16 17:31:29.489+00	2026-06-27 21:31:29.48975+00	2026-06-27 21:31:29.48975+00
faee920a-bd36-483c-987d-a2868bc08985	a3e6745c-e533-47dc-8941-f577223b0970	pending	\N	\N	3910	254	3656	\N	\N	\N	2026-06-27 21:31:29.53979+00	2026-06-27 21:31:29.53979+00
f772a113-41e5-4465-a614-d55af7bf1119	8e604c03-a3d4-4e7c-8d83-9a02e09872ee	pending	\N	\N	11894	773	11121	\N	\N	\N	2026-06-27 21:31:29.553994+00	2026-06-27 21:31:29.553994+00
0ce72dfd-a9df-465d-a334-fdb52f8b2316	63c96eb0-3c54-4d6b-a809-e3eff14028f6	under_review	\N	\N	2305	150	2155	\N	\N	\N	2026-06-27 21:31:29.568767+00	2026-06-27 21:31:29.568767+00
a248d5e1-def5-4db1-923a-efacb9759a77	47ee6492-0323-4370-a2ce-87f2ab949376	paid	jeeb	TXN-136180	5993	390	5603	\N	\N	2026-05-09 15:31:29.582+00	2026-06-27 21:31:29.583278+00	2026-06-27 21:31:29.583278+00
c795f179-2434-4c50-b9d7-3111dd69f2a6	804bbe6b-774b-4a61-9e01-8878d03fe0aa	paid	cash	TXN-872517	11617	755	10862	\N	\N	2026-05-08 15:31:29.605+00	2026-06-27 21:31:29.606024+00	2026-06-27 21:31:29.606024+00
1ed4b119-ab38-4ddc-8e7a-130fdefd03cb	150b9e3d-77a8-4ded-92a7-d726e0894f10	paid	cash	TXN-992291	14890	968	13922	\N	\N	2026-05-07 17:31:29.628+00	2026-06-27 21:31:29.628715+00	2026-06-27 21:31:29.628715+00
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallet_transactions (id, wallet_id, order_id, type, amount, net_amount, method, description, created_at) FROM stdin;
d9c5c704-37cb-4a3a-b36a-f8bfd5f2f1d3	89ea371b-4287-4788-b5ac-c674a1f2d861	e8d78110-18b1-4fa1-819e-22754d843206	commission	847	12190	jeeb	عمولة نقلة BR-2024-00104	2026-06-27 21:31:28.780815+00
06b739cf-946a-4a8b-82ef-b50e628bcc03	3760d24c-f7bb-4edf-b7e7-42bfb4bc34bd	e8d78110-18b1-4fa1-819e-22754d843206	credit	12190	12190	jeeb	صافي نقلة BR-2024-00104	2026-06-27 21:31:28.783849+00
f60d12cc-3d61-4922-9f4f-7f7d6c6ec9b0	89ea371b-4287-4788-b5ac-c674a1f2d861	71c0dfb7-961b-4538-ad5a-91e38666d2db	commission	969	13939	cash	عمولة طرد BR-2024-00107	2026-06-27 21:31:28.849295+00
4da5d210-5741-4b0e-8aac-3135ee074e05	dd27e810-d68d-4b4e-89b2-8f61168f400e	71c0dfb7-961b-4538-ad5a-91e38666d2db	credit	13939	13939	cash	صافي طرد BR-2024-00107	2026-06-27 21:31:28.852154+00
52006935-cd55-45f2-94a5-7a3a8b707876	89ea371b-4287-4788-b5ac-c674a1f2d861	d7e9d04b-b537-4a1c-afea-e9e433d75075	commission	916	13183	bank_light	عمولة طرد BR-2024-00108	2026-06-27 21:31:28.873024+00
10ddd44e-0ab7-47a0-8fc9-b25c2645f968	f4434320-32bd-48ef-88b0-83e097e2cb4f	d7e9d04b-b537-4a1c-afea-e9e433d75075	credit	13183	13183	bank_light	صافي طرد BR-2024-00108	2026-06-27 21:31:28.875776+00
2b778dca-ab54-4e9f-8016-5d9cbd99befe	89ea371b-4287-4788-b5ac-c674a1f2d861	fb0673bb-be39-42d9-9c9a-5b09af2406fd	commission	948	13640	jeeb	عمولة نقلة BR-2024-00109	2026-06-27 21:31:28.894672+00
3d707bcd-3684-4c9c-bf63-a1370140a134	7c789fef-8d43-494e-bf6d-f2782f3e06d6	fb0673bb-be39-42d9-9c9a-5b09af2406fd	credit	13640	13640	jeeb	صافي نقلة BR-2024-00109	2026-06-27 21:31:28.897386+00
aa7037d8-53de-4e55-a47c-066735fb457e	89ea371b-4287-4788-b5ac-c674a1f2d861	47581c1a-11ca-41c6-b09b-b63243cf3147	commission	274	3946	jeeb	عمولة نقلة BR-2024-00116	2026-06-27 21:31:29.012981+00
5a9ad77b-cba7-4210-906e-e6d980ba61df	3760d24c-f7bb-4edf-b7e7-42bfb4bc34bd	47581c1a-11ca-41c6-b09b-b63243cf3147	credit	3946	3946	jeeb	صافي نقلة BR-2024-00116	2026-06-27 21:31:29.016018+00
32e98b6c-880b-431b-8d6d-2d2de855b3b0	89ea371b-4287-4788-b5ac-c674a1f2d861	12fdb337-149d-457e-8686-5fcca3991d64	commission	235	3384	bank_light	عمولة طرد BR-2024-00117	2026-06-27 21:31:29.033495+00
731cdb5d-a285-430b-a88c-081991a573ae	fc11eac1-bbe7-4f93-8af0-14b65412df4a	12fdb337-149d-457e-8686-5fcca3991d64	credit	3384	3384	bank_light	صافي طرد BR-2024-00117	2026-06-27 21:31:29.035978+00
a3189e2e-bbe0-4cf7-8826-8c207a479840	89ea371b-4287-4788-b5ac-c674a1f2d861	a7838df3-1844-4456-aa8a-259b49c7b732	commission	279	4016	bank_light	عمولة نقلة BR-2024-00118	2026-06-27 21:31:29.058728+00
947ad2f3-8d7e-4660-ad60-0c1bc15ae207	ccc1f5b7-a94b-4dc4-bf0a-bde99cd8b116	a7838df3-1844-4456-aa8a-259b49c7b732	credit	4016	4016	bank_light	صافي نقلة BR-2024-00118	2026-06-27 21:31:29.060984+00
c779a0b7-83a4-44aa-927a-82a80acefde7	89ea371b-4287-4788-b5ac-c674a1f2d861	3f87ca2a-cee4-495b-84ee-d3392620b6ad	commission	1099	15813	mobile_money	عمولة طرد BR-2024-00119	2026-06-27 21:31:29.08626+00
6cc053b9-e892-403a-b86d-71b9b19eca26	dd27e810-d68d-4b4e-89b2-8f61168f400e	3f87ca2a-cee4-495b-84ee-d3392620b6ad	credit	15813	15813	mobile_money	صافي طرد BR-2024-00119	2026-06-27 21:31:29.089542+00
cf5dfef1-2a2a-456e-9e67-6dc0eafa8a6e	89ea371b-4287-4788-b5ac-c674a1f2d861	353db9cc-b002-4c6e-bc7d-8976b378bec6	commission	239	3432	jeeb	عمولة طرد BR-2024-00120	2026-06-27 21:31:29.114624+00
78ae8f35-d06a-48b0-81bf-d59c9257c7ea	f4434320-32bd-48ef-88b0-83e097e2cb4f	353db9cc-b002-4c6e-bc7d-8976b378bec6	credit	3432	3432	jeeb	صافي طرد BR-2024-00120	2026-06-27 21:31:29.117662+00
cd9e5212-4934-480a-8358-e3d57e3c030e	89ea371b-4287-4788-b5ac-c674a1f2d861	0593469e-ea75-49df-9904-7ee0099a78c2	commission	600	8635	one_cash	عمولة نقلة BR-2024-00128	2026-06-27 21:31:29.249225+00
311aebda-63b5-464b-b61d-8fadbbb00265	3760d24c-f7bb-4edf-b7e7-42bfb4bc34bd	0593469e-ea75-49df-9904-7ee0099a78c2	credit	8635	8635	one_cash	صافي نقلة BR-2024-00128	2026-06-27 21:31:29.251862+00
97247690-b46e-4cee-8cb1-07476ec78068	89ea371b-4287-4788-b5ac-c674a1f2d861	9a1133f0-fa50-4f62-8d56-b91a157da1b4	commission	333	4783	cash	عمولة نقلة BR-2024-00129	2026-06-27 21:31:29.270024+00
4ec76a59-97b0-4361-9e3d-11adeaeb3e9d	fc11eac1-bbe7-4f93-8af0-14b65412df4a	9a1133f0-fa50-4f62-8d56-b91a157da1b4	credit	4783	4783	cash	صافي نقلة BR-2024-00129	2026-06-27 21:31:29.272202+00
268db682-98c3-4de3-9680-defe35f71567	89ea371b-4287-4788-b5ac-c674a1f2d861	3948cc5a-1d66-4051-a709-dc4c70ccd70b	commission	599	8609	bank_light	عمولة طرد BR-2024-00130	2026-06-27 21:31:29.28927+00
94262c8c-6ed4-40a4-8034-f92dcdcd9d2f	ccc1f5b7-a94b-4dc4-bf0a-bde99cd8b116	3948cc5a-1d66-4051-a709-dc4c70ccd70b	credit	8609	8609	bank_light	صافي طرد BR-2024-00130	2026-06-27 21:31:29.29172+00
1c368a92-3852-4b5d-81b2-fcde87b74340	89ea371b-4287-4788-b5ac-c674a1f2d861	f22995f3-8822-4cd5-9084-90e155f03a7e	commission	937	13481	bank_light	عمولة نقلة BR-2024-00131	2026-06-27 21:31:29.31257+00
864e325f-6fd6-4ca0-b612-3665445e3865	dd27e810-d68d-4b4e-89b2-8f61168f400e	f22995f3-8822-4cd5-9084-90e155f03a7e	credit	13481	13481	bank_light	صافي نقلة BR-2024-00131	2026-06-27 21:31:29.315797+00
628f8fcf-911b-4ee7-83e1-ebef2a538e80	89ea371b-4287-4788-b5ac-c674a1f2d861	a4e32796-ee4d-49d3-a906-89533ff28b8d	commission	743	10686	mobile_money	عمولة طرد BR-2024-00137	2026-06-27 21:31:29.399453+00
478f5802-8ef6-454a-8dfa-df80195754e1	b913fd70-e772-44bf-ab43-986424e47715	a4e32796-ee4d-49d3-a906-89533ff28b8d	credit	10686	10686	mobile_money	صافي طرد BR-2024-00137	2026-06-27 21:31:29.401725+00
efef3638-379a-4a8e-84e9-52e2cb39558f	89ea371b-4287-4788-b5ac-c674a1f2d861	fe691ec6-e048-4176-beda-2ae477c4241d	commission	564	8112	mobile_money	عمولة نقلة BR-2024-00140	2026-06-27 21:31:29.452125+00
8931d97c-ce00-4094-8b16-9b183747cae4	3760d24c-f7bb-4edf-b7e7-42bfb4bc34bd	fe691ec6-e048-4176-beda-2ae477c4241d	credit	8112	8112	mobile_money	صافي نقلة BR-2024-00140	2026-06-27 21:31:29.454416+00
757b73a1-6039-4f60-b5af-7f8b5b8b7c33	89ea371b-4287-4788-b5ac-c674a1f2d861	3e063702-4820-42c0-b26e-ed4e698d6014	commission	181	2597	flooss	عمولة طرد BR-2024-00141	2026-06-27 21:31:29.475022+00
6afbbab5-7ccc-4bac-bd50-69f65d4a98d4	fc11eac1-bbe7-4f93-8af0-14b65412df4a	3e063702-4820-42c0-b26e-ed4e698d6014	credit	2597	2597	flooss	صافي طرد BR-2024-00141	2026-06-27 21:31:29.4776+00
6ea4c322-dc5f-4b05-a16d-0d47daa34ed2	89ea371b-4287-4788-b5ac-c674a1f2d861	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	commission	1057	15199	mobile_money	عمولة طرد BR-2024-00142	2026-06-27 21:31:29.494264+00
9df8523d-1d92-47d4-bb8b-61e01a5ceed0	ccc1f5b7-a94b-4dc4-bf0a-bde99cd8b116	1bd01cf1-4323-43d7-9e30-7ccff4f02e29	credit	15199	15199	mobile_money	صافي طرد BR-2024-00142	2026-06-27 21:31:29.496548+00
7a0876f4-03a8-4c33-b270-77aae725e235	89ea371b-4287-4788-b5ac-c674a1f2d861	47ee6492-0323-4370-a2ce-87f2ab949376	commission	390	5603	jeeb	عمولة نقلة BR-2024-00149	2026-06-27 21:31:29.587722+00
b3c699d8-a1a1-4f65-83a5-c108f2b4a20c	b913fd70-e772-44bf-ab43-986424e47715	47ee6492-0323-4370-a2ce-87f2ab949376	credit	5603	5603	jeeb	صافي نقلة BR-2024-00149	2026-06-27 21:31:29.590188+00
d3aa7069-7367-4d4d-8b14-c32bded96cc2	89ea371b-4287-4788-b5ac-c674a1f2d861	804bbe6b-774b-4a61-9e01-8878d03fe0aa	commission	755	10862	cash	عمولة نقلة BR-2024-00150	2026-06-27 21:31:29.611065+00
bed3876f-f31e-4c4e-9c3b-101a1c98032e	7f70ca37-af47-4534-bc5d-7a05d2a13805	804bbe6b-774b-4a61-9e01-8878d03fe0aa	credit	10862	10862	cash	صافي نقلة BR-2024-00150	2026-06-27 21:31:29.613841+00
ca5917a6-6ab4-45a0-9225-63a88ebf439a	89ea371b-4287-4788-b5ac-c674a1f2d861	150b9e3d-77a8-4ded-92a7-d726e0894f10	commission	968	13922	cash	عمولة نقلة BR-2024-00151	2026-06-27 21:31:29.633579+00
ade9453e-9a4f-4d9d-88c1-b10e7203f44c	576ce693-8f91-4daf-9c27-579bc593cd7b	150b9e3d-77a8-4ded-92a7-d726e0894f10	credit	13922	13922	cash	صافي نقلة BR-2024-00151	2026-06-27 21:31:29.635781+00
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallets (id, owner_type, agent_id, balance, created_at, updated_at) FROM stdin;
89ea371b-4287-4788-b5ac-c674a1f2d861	platform	\N	12933	2026-06-27 21:31:28.675849+00	2026-06-27 21:31:28.675849+00
c5801cba-bb50-4f11-bac0-b40dbfea8f9e	agent	a577b0c0-3663-4b81-8609-cdb5eaee92d7	0	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
b913fd70-e772-44bf-ab43-986424e47715	agent	6416c8eb-3dc9-4667-b043-ff97ddb5e457	16289	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
7f70ca37-af47-4534-bc5d-7a05d2a13805	agent	3221b11c-540c-42a3-91b7-ba388e2011c4	10862	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
576ce693-8f91-4daf-9c27-579bc593cd7b	agent	9c1a4b5c-2245-46d0-a241-a39b4b9fb5b7	13922	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
3760d24c-f7bb-4edf-b7e7-42bfb4bc34bd	agent	1450001c-ef41-4838-856d-46a66aaafdaf	32883	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
fc11eac1-bbe7-4f93-8af0-14b65412df4a	agent	0000d1ac-46ea-4d18-8b5e-854d04a8f797	10764	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
ccc1f5b7-a94b-4dc4-bf0a-bde99cd8b116	agent	64b576d4-9eed-4bac-b5ba-b3441cd8a534	27824	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
dd27e810-d68d-4b4e-89b2-8f61168f400e	agent	8427c3cb-8ea4-4167-a713-48b82536027a	43233	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
f4434320-32bd-48ef-88b0-83e097e2cb4f	agent	630fd975-b87a-42fc-9365-f65d86365f54	16615	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
7c789fef-8d43-494e-bf6d-f2782f3e06d6	agent	c92bc812-acc4-4125-9bc1-6e38a623859b	13640	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
6cc41f32-adda-484e-995f-b680d474a298	agent	bd611816-85ee-47d4-969e-4ba7e62b2dda	0	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
ca469216-e550-4eb2-ac6d-5d4f7c6ccbc5	agent	37ff8e7b-252e-46c7-82b6-9f57dd01ec58	0	2026-06-27 21:31:28.68178+00	2026-06-27 21:31:28.68178+00
\.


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

\unrestrict kk2Oxr1l9mCbe3gCmBHhMLq1pzCKYwCl4WjuWb5usDzTsc8dAmZfoAC9Cz7aVZU

