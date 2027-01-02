import { describe, expect, test } from "bun:test";
import { describeElements } from "../src/tap-elements";

describe("describeElements", () => {
  test("strips Android bounds with preceding whitespace and preserves tag, id, label, and children", () => {
    const tree = [
      '  [1] <android.widget.Button id="send_btn" clickable="true" /> "Send"   [800,1900][1040,2020]',
      '    <android.widget.TextView /> "SMS"',
      '  [2] <android.widget.TextView id="plain" /> "No bounds"',
    ].join("\n");

    expect(describeElements(tree)).toEqual([
      {
        index: 1,
        desc: '<android.widget.Button /> "Send" — contains: "SMS"',
        texts: ["Send", "SMS"],
      },
      {
        index: 2,
        desc: '<android.widget.TextView /> "No bounds"',
        texts: ["No bounds"],
      },
    ]);

    expect(describeElements(tree, { ids: true })[0]).toEqual({
      index: 1,
      desc: '<android.widget.Button id="send_btn" /> "Send" — contains: "SMS"',
      texts: ["Send", "SMS"],
    });
  });

  test("strips leading bounds and iOS CGRect bounds cleanly", () => {
    const androidLeading = '[1] [0,0][100,50] "Top"';
    expect(describeElements(androidLeading)).toEqual([
      { index: 1, desc: ' "Top"', texts: ["Top"] },
    ]);

    const iosTree = "[3] Button, {{10, 20}, {80, 40}}, label: 'Send'";
    expect(describeElements(iosTree)).toEqual([
      { index: 3, desc: "Button, label: 'Send'", texts: ["Send"] },
    ]);
  });

  test("completes in linear time on adversarial whitespace and repeated brace lines", () => {
    const lines = [
      `[1] <android.widget.Button /> "sms${" ".repeat(20_000)}x"`,
      `[2] <android.widget.Button /> "sms${"\u00A0".repeat(20_000)}x"`,
      `[3] Button, ${"{{".repeat(10_000)}label: 'Send'`,
    ].join("\n");

    const t0 = performance.now();
    const result = describeElements(lines);
    const elapsed = performance.now() - t0;

    expect(result).toHaveLength(3);
    expect(elapsed).toBeLessThan(20);
  });
});
