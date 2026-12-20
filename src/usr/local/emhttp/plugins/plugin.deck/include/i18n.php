<?php
/* The WebGUI already selects $locale. Load only a catalogue shipped with Plugin Deck. */
function pdk_catalogue($locale) {
    if (!is_string($locale) || !preg_match('/^[a-z]{2,3}_[A-Z]{2}$/D', $locale)) return [];
    $file = dirname(__DIR__) . '/locales/' . $locale . '.json';
    if (!is_readable($file)) return [];
    $messages = json_decode(file_get_contents($file), true);
    if (!is_array($messages)) return [];
    return array_filter($messages, 'is_string');
}

function pdk_text($catalogue, $message) {
    return $catalogue[$message] ?? $message;
}

function pdk_json($value) {
    return json_encode($value, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_INVALID_UTF8_SUBSTITUTE);
}
