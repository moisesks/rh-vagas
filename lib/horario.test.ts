import { describe, expect, it } from "vitest";
import { paraHorario, paraMinutos } from "./horario";

describe("horário", () => {
  it("converte entrada do 1º turno para minutos e de volta", () => {
    expect(paraMinutos("05:40")).toBe(340);
    expect(paraHorario(340)).toBe("05:40");
  });
});
