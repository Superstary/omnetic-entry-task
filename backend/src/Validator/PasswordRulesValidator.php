<?php

declare(strict_types=1);

namespace App\Validator;

use Symfony\Component\Validator\Constraint;
use Symfony\Component\Validator\ConstraintValidator;
use Symfony\Component\Validator\Exception\UnexpectedTypeException;
use Symfony\Component\Validator\Exception\UnexpectedValueException;

final class PasswordRulesValidator extends ConstraintValidator
{
    public function validate(mixed $value, Constraint $constraint): void
    {
        if (!$constraint instanceof PasswordRules) {
            throw new UnexpectedTypeException($constraint, PasswordRules::class);
        }
        if (null === $value || '' === $value) {
            return;
        }
        if (!\is_string($value)) {
            throw new UnexpectedValueException($value, 'string');
        }

        // Only the first missing rule is reported: the API gives one error per field.
        $rules = [
            ['/\p{Lu}/u', $constraint->missingUppercaseMessage, PasswordRules::MISSING_UPPERCASE_ERROR],
            ['/[0-9]/', $constraint->missingDigitMessage, PasswordRules::MISSING_DIGIT_ERROR],
            ['/[^\p{L}\p{N}\s]/u', $constraint->missingSpecialCharacterMessage, PasswordRules::MISSING_SPECIAL_CHARACTER_ERROR],
        ];
        foreach ($rules as [$pattern, $message, $code]) {
            if (1 !== preg_match($pattern, $value)) {
                $this->context->buildViolation($message)->setCode($code)->addViolation();

                return;
            }
        }
    }
}
