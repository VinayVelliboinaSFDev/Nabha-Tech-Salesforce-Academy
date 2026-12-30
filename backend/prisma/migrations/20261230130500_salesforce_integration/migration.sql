-- CreateEnum
CREATE TYPE "SalesforceConnectionStatus" AS ENUM ('CONNECTED', 'REVOKED', 'ERROR');

-- CreateEnum
CREATE TYPE "SalesforceAuditStatus" AS ENUM ('SUCCESS', 'FAILURE', 'DENIED');

-- CreateTable
CREATE TABLE "salesforce_oauth_states" (
    "id" UUID NOT NULL,
    "state_hash" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "encrypted_verifier" TEXT NOT NULL,
    "redirect_uri" TEXT NOT NULL,
    "scopes" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "consumed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "salesforce_oauth_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salesforce_connections" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "org_id" TEXT NOT NULL,
    "sf_user_id" TEXT NOT NULL,
    "sf_username" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "instance_url" TEXT NOT NULL,
    "login_url" TEXT NOT NULL,
    "scopes" TEXT NOT NULL,
    "encrypted_access_token" TEXT,
    "encrypted_refresh_token" TEXT,
    "status" "SalesforceConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_used_at" TIMESTAMPTZ(3),
    "revoked_at" TIMESTAMPTZ(3),
    "last_error" TEXT,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "salesforce_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "salesforce_audit_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "connection_id" UUID,
    "action" TEXT NOT NULL,
    "status" "SalesforceAuditStatus" NOT NULL,
    "target" TEXT,
    "duration_ms" INTEGER,
    "error_message" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "salesforce_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "salesforce_oauth_states_state_hash_key" ON "salesforce_oauth_states"("state_hash");

-- CreateIndex
CREATE INDEX "salesforce_oauth_states_user_id_idx" ON "salesforce_oauth_states"("user_id");

-- CreateIndex
CREATE INDEX "salesforce_oauth_states_expires_at_idx" ON "salesforce_oauth_states"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "salesforce_connections_user_id_key" ON "salesforce_connections"("user_id");

-- CreateIndex
CREATE INDEX "salesforce_connections_org_id_idx" ON "salesforce_connections"("org_id");

-- CreateIndex
CREATE INDEX "salesforce_connections_status_idx" ON "salesforce_connections"("status");

-- CreateIndex
CREATE INDEX "salesforce_audit_logs_user_id_created_at_idx" ON "salesforce_audit_logs"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "salesforce_audit_logs_connection_id_idx" ON "salesforce_audit_logs"("connection_id");

-- CreateIndex
CREATE INDEX "salesforce_audit_logs_action_idx" ON "salesforce_audit_logs"("action");

-- AddForeignKey
ALTER TABLE "salesforce_oauth_states" ADD CONSTRAINT "salesforce_oauth_states_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salesforce_connections" ADD CONSTRAINT "salesforce_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salesforce_audit_logs" ADD CONSTRAINT "salesforce_audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "salesforce_audit_logs" ADD CONSTRAINT "salesforce_audit_logs_connection_id_fkey" FOREIGN KEY ("connection_id") REFERENCES "salesforce_connections"("id") ON DELETE SET NULL ON UPDATE CASCADE;
