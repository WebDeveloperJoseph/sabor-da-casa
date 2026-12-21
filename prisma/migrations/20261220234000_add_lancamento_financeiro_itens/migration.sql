CREATE TABLE "lancamentos_financeiros_itens" (
    "id" SERIAL NOT NULL,
    "lancamento_id" INTEGER NOT NULL,
    "prato_id" INTEGER,
    "nome" VARCHAR(200) NOT NULL,
    "tamanho" VARCHAR(10),
    "quantidade" INTEGER NOT NULL,
    "valor_unitario" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "lancamentos_financeiros_itens_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lancamentos_financeiros_itens_lancamento_id_idx"
ON "lancamentos_financeiros_itens"("lancamento_id");

CREATE INDEX "lancamentos_financeiros_itens_prato_id_idx"
ON "lancamentos_financeiros_itens"("prato_id");

ALTER TABLE "lancamentos_financeiros_itens"
ADD CONSTRAINT "lancamentos_financeiros_itens_lancamento_id_fkey"
FOREIGN KEY ("lancamento_id") REFERENCES "lancamentos_financeiros"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "lancamentos_financeiros_itens"
ADD CONSTRAINT "lancamentos_financeiros_itens_prato_id_fkey"
FOREIGN KEY ("prato_id") REFERENCES "pratos"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
