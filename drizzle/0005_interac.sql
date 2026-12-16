DROP TRIGGER credit_client_after_payment;
--> statement-breakpoint
CREATE TABLE payments_new (
 id TEXT PRIMARY KEY,
 client_id TEXT NOT NULL REFERENCES clients(id),
 provider TEXT NOT NULL CHECK(provider IN ('stripe','paypal','square','wise','coingate','btcpay','anypay','interac')),
 provider_order_id TEXT UNIQUE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed','cancelled','refunded')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 500 AND 50000),
 currency TEXT NOT NULL DEFAULT 'USD' CHECK(currency='USD'),
 description TEXT NOT NULL DEFAULT 'tv2u account credit',
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 paid_at TEXT
);
--> statement-breakpoint
INSERT INTO payments_new SELECT * FROM payments;
--> statement-breakpoint
DROP TABLE payments;
--> statement-breakpoint
ALTER TABLE payments_new RENAME TO payments;
--> statement-breakpoint
CREATE INDEX payments_client_created ON payments(client_id,created_at DESC);
--> statement-breakpoint
CREATE TRIGGER credit_client_after_payment AFTER UPDATE OF status ON payments
WHEN OLD.status <> 'paid' AND NEW.status = 'paid'
BEGIN
 UPDATE clients SET balance_cents=balance_cents+NEW.amount_cents,updated_at=NEW.updated_at WHERE id=NEW.client_id;
END;
