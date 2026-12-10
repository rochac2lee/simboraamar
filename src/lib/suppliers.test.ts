import { describe, expect, it } from "vitest";
import { maskMoney, parseMoney, parseSuppliers, remainingBalance, validateSupplier } from "@/lib/suppliers";

describe("Controle de fornecedores", () => {
  it("aplica máscara em reais, com centavos e separadores brasileiros", () => {
    expect(maskMoney("123456")).toBe("R$\u00a01.234,56");
    expect(maskMoney("R$ 1.234,56")).toBe("R$\u00a01.234,56");
    expect(maskMoney("1")).toBe("R$\u00a00,01");
    expect(parseMoney(maskMoney("123456"))).toBe(123456);
  });

  it("considera uma entrada vazia como zero sem aceitar total zerado", () => {
    const deposit = parseMoney("");
    expect(deposit).toBe(0);
    expect(validateSupplier("Buffet", 58000, deposit)).toBeNull();
    expect(remainingBalance({ total: 58000, deposit: deposit ?? -1, paid: false })).toBe(58000);
    expect(validateSupplier("Buffet", parseMoney(""), deposit)).toBe("Informe um valor total maior que zero.");
  });

  it("recusa entrada superior ao total", () => {
    expect(validateSupplier("Buffet", 10000, 12000)).toBe(
      "A entrada não pode ser maior que o valor total.",
    );
  });

  it("parseia lista de fornecedores", () => {
    const list = parseSuppliers([
      { id: "a", name: "Buffet", total: 10000, deposit: 0, paid: false, received: true },
      { id: "b", name: "", total: 100, deposit: 0 },
    ]);
    expect(list).toHaveLength(1);
    expect(list[0]?.name).toBe("Buffet");
  });
});