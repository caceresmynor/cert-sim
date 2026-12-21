import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  InlineCodeText,
  parseInlineCodeSegments,
} from "../src/components/InlineCodeText.tsx";

describe("InlineCodeText safe rendering", () => {
  it("parses backtick-delimited inline code into text and code segments", () => {
    const segments = parseInlineCodeSegments(
      "Run `terraform validate` before `terraform plan -out=tfplan`.",
    );
    expect(segments).toEqual([
      { type: "text", value: "Run " },
      { type: "code", value: "terraform validate" },
      { type: "text", value: " before " },
      { type: "code", value: "terraform plan -out=tfplan" },
      { type: "text", value: "." },
    ]);
  });

  it("renders inline code as <code> elements without raw backticks", () => {
    const html = renderToStaticMarkup(
      createElement(InlineCodeText, {
        text: "Use `terraform apply -refresh-only` safely.",
      }),
    );

    expect(html).toContain("<code");
    expect(html).toContain(">terraform apply -refresh-only</code>");
    expect(html).not.toContain("`");
  });

  it("escapes HTML tags safely as plain text both outside and inside backticks", () => {
    const html = renderToStaticMarkup(
      createElement(InlineCodeText, {
        text: "Avoid <script>alert(1)</script> and `<img src=x onerror=alert(2)>`.",
      }),
    );

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=alert(2)&gt;");
  });
});
