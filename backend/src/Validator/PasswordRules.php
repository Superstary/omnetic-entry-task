<?php

declare(strict_types=1);

namespace App\Validator;

use Symfony\Component\Validator\Constraint;

/**
 * A password has at least one uppercase letter, one digit and one special character. A special
 * character is any character that is not a letter, a digit or whitespace. The frontend checks the
 * same rules in src/schemas/auth.ts.
 */
#[\Attribute(\Attribute::TARGET_PROPERTY | \Attribute::TARGET_METHOD | \Attribute::IS_REPEATABLE)]
final class PasswordRules extends Constraint
{
    public const string MISSING_UPPERCASE_ERROR = '4c0b1f0e-6a3e-4f5f-9c55-0d6f3e5b8a01';
    public const string MISSING_DIGIT_ERROR = '9d7e2a43-1b8c-4e0f-a3d2-5f6c7b8e9a02';
    public const string MISSING_SPECIAL_CHARACTER_ERROR = 'e3a5c6b7-2d4f-4a8e-b1c9-7f0d2e3a4b03';

    protected const array ERROR_NAMES = [
        self::MISSING_UPPERCASE_ERROR => 'MISSING_UPPERCASE_ERROR',
        self::MISSING_DIGIT_ERROR => 'MISSING_DIGIT_ERROR',
        self::MISSING_SPECIAL_CHARACTER_ERROR => 'MISSING_SPECIAL_CHARACTER_ERROR',
    ];

    public string $missingUppercaseMessage = 'The password must contain at least one uppercase letter.';
    public string $missingDigitMessage = 'The password must contain at least one digit.';
    public string $missingSpecialCharacterMessage = 'The password must contain at least one special character.';
}
