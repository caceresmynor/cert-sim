import { describe, expect, it } from "vitest";
import {
  lintQuestionEditorial,
  lintTrackBankEditorial,
} from "../src/shared/editorialLinter.ts";
import { TRACKS } from "../src/tracks/registry.ts";

describe("Automated Spanish editorial linter", () => {
  it("passes the entire registered question bank with zero violations", () => {
    const violations = lintTrackBankEditorial(TRACKS);
    expect(violations).toEqual([]);
  });

  it("rejects literal true/false calques such as 'Falso es correcto' and 'Verdadero es incorrecto'", () => {
    const violations = lintQuestionEditorial("terraform-004", {
      id: "TF004-D1-999",
      verifiedFact: {
        en: "Terraform configuration files are declarative and resolve dependencies using a graph.",
        es: "Los archivos de configuración de Terraform son declarativos y resuelven dependencias mediante un grafo.",
      },
      explanation: {
        en: "The correct answer is False. Terraform builds a dependency graph regardless of block order in .tf files.",
        es: "Falso es correcto. Terraform construye un grafo de dependencias sin importar el orden de los bloques en .tf.",
      },
    });

    expect(
      violations.some((v) => v.rule === "spanish-true-false-calque"),
    ).toBe(true);
  });

  it("rejects Spanish gender agreement errors such as 'Opción A es correcto'", () => {
    const violations = lintQuestionEditorial("terraform-004", {
      id: "TF004-D2-999",
      verifiedFact: {
        en: "The lock file pins exact provider versions and checksums.",
        es: "El archivo de bloqueo fija versiones exactas de providers y checksums.",
      },
      explanation: {
        en: "Option A is correct because .terraform.lock.hcl pins provider versions and verifies cryptographic checksums.",
        es: "Opción A es correcto porque .terraform.lock.hcl fija versiones de providers y verifica checksums criptográficos.",
      },
    });

    expect(
      violations.some((v) => v.rule === "spanish-option-gender-agreement"),
    ).toBe(true);
  });

  it("rejects explanations shorter than 40 characters", () => {
    const violations = lintQuestionEditorial("terraform-004", {
      id: "TF004-D3-999",
      verifiedFact: {
        en: "terraform validate checks syntax locally.",
        es: "terraform validate verifica sintaxis localmente.",
      },
      explanation: {
        en: "Too short.",
        es: "Muy corta.",
      },
    });

    expect(violations.filter((v) => v.rule === "explanation-too-short")).toHaveLength(2);
  });

  it("accepts natural Spanish phrasing like 'La respuesta correcta es Falso:' and 'La opción A es correcta:'", () => {
    const violations = lintQuestionEditorial("terraform-004", {
      id: "TF004-D1-998",
      verifiedFact: {
        en: "Terraform configuration files are declarative and resolve dependencies using a graph.",
        es: "Los archivos de configuración de Terraform son declarativos y resuelven dependencias mediante un grafo.",
      },
      explanation: {
        en: "The correct answer is False: Terraform builds a dependency graph regardless of block order in .tf files.",
        es: "La respuesta correcta es Falso: Terraform construye un grafo de dependencias sin importar el orden de los bloques. La opción A es correcta en este ejemplo.",
      },
    });

    expect(violations).toEqual([]);
  });
});
