const stylelint = require("stylelint");

const ruleName = "plugin/no-permanent-map-label-card";
const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (property) =>
    `Unexpected "${property}" on a permanent map label; keep permanent labels as plain text.`,
});

const rule = (primaryOption) => (root, result) => {
  if (
    !stylelint.utils.validateOptions(result, ruleName, {
      actual: primaryOption,
      possible: true,
    })
  ) {
    return;
  }

  root.walkRules((ruleNode) => {
    if (!ruleNode.selectors.some((selector) => selector.includes(".map-label--permanent"))) {
      return;
    }

    ruleNode.walkDecls((declaration) => {
      const property = declaration.prop.toLowerCase();
      const value = declaration.value.trim().toLowerCase();
      const isBackground =
        /^background(?:-.+)?$/.test(property) && !["transparent", "none"].includes(value);
      const isBorder =
        /^border(?:-.+)?$/.test(property) && !["none", "0", "0px"].includes(value);
      const isShadow = property === "box-shadow" && value !== "none";
      const isDropShadow = property === "filter" && value.includes("drop-shadow");

      if (isBackground || isBorder || isShadow || isDropShadow) {
        stylelint.utils.report({
          message: messages.rejected(property),
          node: declaration,
          result,
          ruleName,
        });
      }
    });
  });
};

module.exports = stylelint.createPlugin(ruleName, rule);
