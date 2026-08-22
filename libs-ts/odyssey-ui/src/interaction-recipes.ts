const interactionRecipeBrand: unique symbol = Symbol("OdysseyInteractionRecipe");

/**
 * An opaque, build-time interaction policy. Recipes are selected by presets;
 * components and applications do not select individual visual effects.
 */
export interface OdysseyInteractionRecipe {
  readonly [interactionRecipeBrand]: true;
}

type FeedbackDriver = "outline-wave" | "radial-ripple";
type ActionSurface = "filled" | "outlined" | "plain";

interface InteractionRule {
  driver: FeedbackDriver;
  surfaces: readonly ActionSurface[];
}

interface InternalInteractionRecipe extends OdysseyInteractionRecipe {
  readonly rules: readonly InteractionRule[];
}

function defineInteractionRecipe(rules: readonly InteractionRule[]): OdysseyInteractionRecipe {
  return Object.freeze({ [interactionRecipeBrand]: true, rules }) as InternalInteractionRecipe;
}

export const odysseyInteractionRecipes = Object.freeze({
  quiet: defineInteractionRecipe([]),
  antDesign: defineInteractionRecipe([{ driver: "outline-wave", surfaces: ["filled", "outlined"] }]),
  material: defineInteractionRecipe([{ driver: "radial-ripple", surfaces: ["filled", "outlined", "plain"] }]),
});

export function getInteractionRules(recipe: OdysseyInteractionRecipe | undefined): readonly InteractionRule[] {
  return recipe ? (recipe as InternalInteractionRecipe).rules : [];
}
