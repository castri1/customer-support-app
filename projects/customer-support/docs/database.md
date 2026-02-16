-- Core Organizations & Multitenancy
CREATE TABLE organizations (
    org_id CHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('FULFILLMENT', 'SELLER') NOT NULL,
    ai_support_enabled BOOLEAN DEFAULT FALSE,
    ai_support_tier VARCHAR(50),
    default_line_id CHAR(36), -- FK defined after whatsapp_lines
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- WhatsApp Infrastructure
CREATE TABLE whatsapp_lines (
    line_id CHAR(36) PRIMARY KEY,
    org_id CHAR(36) NOT NULL,
    phone_number_id VARCHAR(100) NOT NULL UNIQUE,
    waba_id VARCHAR(100) NOT NULL,
    access_token TEXT, -- Encrypted at rest
    is_shared BOOLEAN DEFAULT FALSE,
    display_name VARCHAR(100),
    FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

ALTER TABLE organizations ADD FOREIGN KEY (default_line_id) REFERENCES whatsapp_lines(line_id);

-- User Management
CREATE TABLE agents (
    agent_id CHAR(36) PRIMARY KEY,
    org_id CHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('ADMIN', 'AGENT') DEFAULT 'AGENT',
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

-- Customer & Order Context
CREATE TABLE buyers (
    buyer_id CHAR(36) PRIMARY KEY,
    whatsapp_id VARCHAR(50) UNIQUE NOT NULL, -- Phone number in E.164
    name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    order_id CHAR(36) PRIMARY KEY,
    external_order_id VARCHAR(100) NOT NULL,
    seller_id CHAR(36) NOT NULL,
    buyer_id CHAR(36) NOT NULL,
    status VARCHAR(50),
    logistics_payload JSON, -- Stores cached shipping/item details for AI analysis
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES organizations(org_id),
    FOREIGN KEY (buyer_id) REFERENCES buyers(buyer_id),
    INDEX (external_order_id)
);

-- Ticket Lifecycle
CREATE TABLE tickets (
    ticket_id CHAR(36) PRIMARY KEY,
    order_id CHAR(36) NOT NULL,
    buyer_id CHAR(36) NOT NULL,
    seller_id CHAR(36) NOT NULL,
    status ENUM('NEW_AI', 'PENDING_FULFILLMENT', 'PENDING_SELLER', 'WAITING_ON_BUYER', 'RESOLVED', 'CLOSED') NOT NULL,
    current_owner_org_id CHAR(36) NOT NULL,
    
    -- Assignment Logic
    assigned_agent_id CHAR(36) NULL, -- The specific agent currently handling the issue
    assigned_at TIMESTAMP NULL,      -- When the agent picked it up
    
    ai_summary TEXT, -- Generated during handovers
    last_buyer_activity_at TIMESTAMP NULL, -- Used to track 24h WhatsApp window
    close_reason VARCHAR(255),
    resolved_by_agent_id CHAR(36), -- Tracking the specific agent who solved it
    closed_by_agent_id CHAR(36),   -- Tracking the specific agent who closed it
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (buyer_id) REFERENCES buyers(buyer_id),
    FOREIGN KEY (seller_id) REFERENCES organizations(org_id),
    FOREIGN KEY (current_owner_org_id) REFERENCES organizations(org_id),
    FOREIGN KEY (assigned_agent_id) REFERENCES agents(agent_id),
    FOREIGN KEY (resolved_by_agent_id) REFERENCES agents(agent_id),
    FOREIGN KEY (closed_by_agent_id) REFERENCES agents(agent_id),
    INDEX (status),
    INDEX (assigned_agent_id, status), -- Crucial for "My Active Tickets" view
    INDEX (last_buyer_activity_at)
);

-- Messaging
CREATE TABLE messages (
    message_id CHAR(36) PRIMARY KEY,
    ticket_id CHAR(36) NOT NULL,
    author_type ENUM('BUYER', 'AI', 'AGENT_FULFILLMENT', 'AGENT_SELLER', 'SYSTEM') NOT NULL,
    author_id CHAR(36), -- FK to agents if human, NULL if AI/System
    content_text TEXT,
    is_internal BOOLEAN DEFAULT FALSE, -- Whisper notes
    whatsapp_message_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id),
    INDEX (ticket_id, created_at)
);

-- Analytics & Classification
CREATE TABLE categories (
    category_id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    target_org_type ENUM('FULFILLMENT', 'SELLER', 'BOTH') NOT NULL
);

CREATE TABLE ticket_category_history (
    history_id CHAR(36) PRIMARY KEY,
    ticket_id CHAR(36) NOT NULL,
    category_id CHAR(36) NOT NULL,
    set_by_actor_type ENUM('AI', 'AGENT_FULFILLMENT', 'AGENT_SELLER') NOT NULL,
    actor_id CHAR(36) NOT NULL, -- UUID of agent or model version
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id),
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE ticket_status_history (
    history_id CHAR(36) PRIMARY KEY,
    ticket_id CHAR(36) NOT NULL,
    status VARCHAR(50) NOT NULL,
    owner_org_id CHAR(36) NOT NULL,
    actor_id CHAR(36), -- The specific agent (or system) who triggered the status change
    entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    exited_at TIMESTAMP NULL,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id),
    FOREIGN KEY (owner_org_id) REFERENCES organizations(org_id),
    FOREIGN KEY (actor_id) REFERENCES agents(agent_id)
);

-- WhatsApp Templates
CREATE TABLE seller_templates (
    template_id CHAR(36) PRIMARY KEY,
    line_id CHAR(36) NOT NULL,
    seller_id CHAR(36) NOT NULL,
    whatsapp_external_id VARCHAR(255) NOT NULL,
    body_content TEXT,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    FOREIGN KEY (line_id) REFERENCES whatsapp_lines(line_id),
    FOREIGN KEY (seller_id) REFERENCES organizations(org_id)
);