export interface ValidationRule<T = unknown> {
  validate: (value: T) => boolean;
  message: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export type RuleSet<T = unknown> = ValidationRule<T>[];

export interface ValidationField<T = unknown> {
  value: T;
  rules: RuleSet<T>;
}

export type ValidationSchema<TFields extends Record<string, unknown>> = {
  [K in keyof TFields]: ValidationField<TFields[K]>;
};
