<?php

declare(strict_types=1);

return (new PhpCsFixer\Config())
    ->setRiskyAllowed(true)
    ->setRules([
        '@Symfony' => true,
        'declare_strict_types' => true,
    ])
    ->setFinder((new PhpCsFixer\Finder())->in(__DIR__)->exclude('var')->notPath(['config/bundles.php', 'config/reference.php']));
