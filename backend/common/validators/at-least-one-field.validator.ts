/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// src/common/validators/at-least-one-field.validator.ts
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'atLeastOneField', async: false })
export class AtLeastOneField implements ValidatorConstraintInterface {
  validate(_: any, args: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const obj = args.object;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return Object.keys(obj).some(
      (key) =>
        key !== '_atLeastOneField' &&
        obj[key] !== undefined &&
        obj[key] !== null,
    );
  }

  defaultMessage() {
    return 'At least one field must be provided';
  }
}
