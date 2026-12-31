import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";

test("single screen opens, selects all six choices and dismisses the dropdown", async () => {
  const module = require("node:module");
  const load = module._load;
  const mocks: Record<string, unknown> = {
    "react-native": {
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      View: "View",
      Text: "Text",
      StyleSheet: { create: (s: unknown) => s },
      useColorScheme: () => "light",
    },
    "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
    "lucide-react-native": {
      ChefHat: "Icon",
      ChevronUp: "Icon",
      ChevronDown: "Icon",
    },
  };
  module._load = function (name: string, ...args: any[]) {
    return mocks[name] ?? load.call(this, name, ...args);
  };
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  let renderer: ReactTestRenderer | undefined;
  try {
    const Screen = require("../src/app/index.tsx").default;
    await act(async () => {
      renderer = create(React.createElement(Screen));
    });
    const trigger = () =>
      renderer!.root.findByProps({ accessibilityRole: "combobox" });
    const rows = () =>
      renderer!.root.findAllByProps({ accessibilityRole: "button" });
    const options = [
      "Airfryer",
      "Soups",
      "Breakfast Receipes",
      "Lunch Receipes",
      "Dinner Receipes",
      "Sanacks and salads",
    ];
    assert.equal(trigger().props.accessibilityLabel, "Select recepies");
    for (const option of options) {
      assert.equal(rows().length, 0);
      await act(async () => trigger().props.onPress());
      assert.deepEqual(
        rows().map((r) => r.props.accessibilityLabel),
        options,
      );
      await act(async () =>
        rows()
          .find((r) => r.props.accessibilityLabel === option)!
          .props.onPress(),
      );
      assert.equal(trigger().props.accessibilityValue.text, option);
      assert.equal(trigger().props.accessibilityState.expanded, false);
    }
    await act(async () => trigger().props.onPress());
    assert.equal(rows()[5].props.accessibilityState.selected, true);
    await act(async () =>
      renderer!.root.findByProps({ accessible: false }).props.onPress(),
    );
    assert.equal(rows().length, 0);
  } finally {
    await act(async () => renderer?.unmount());
    module._load = load;
  }
});
