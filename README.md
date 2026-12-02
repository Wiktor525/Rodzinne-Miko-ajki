# Rodzinne Mikołajki

Aplikacja Next.js + Supabase. Losowanie i weryfikacja kodów odbywają się po stronie serwera.

## Wymagania
- Node.js 20+
- Projekt Supabase
- Konto Vercel połączone z GitHub

## Konfiguracja Supabase
1. Utwórz projekt w Supabase.
2. W SQL Editor uruchom zawartość `supabase.sql`.
3. W Project Settings -> API skopiuj Project URL i `service_role` key. Klucza service role nigdy nie umieszczaj w kodzie ani nie udostępniaj.

## Zmienne środowiskowe w Vercel
- `NEXT_PUBLIC_SUPABASE_URL` – Project URL
- `SUPABASE_SERVICE_ROLE_KEY` – service_role key
- `ADMIN_PASSWORD` – długie, unikalne hasło organizatora
- `SESSION_SECRET` – losowy sekret o długości co najmniej 32 znaków

## Lokalnie
`npm install`, potem `npm run dev`.

## Ważne
Przed udostępnieniem rodzinie wykonaj testowe losowanie. Każde ponowne losowanie usuwa poprzednie kody i tworzy nowe; nowe kody trzeba przekazać uczestnikom ponownie. Wynik jest przypisany do kodu. Użytkownik, który odebrał wynik w tej samej przeglądarce, może wrócić do niego dzięki ciasteczku sesyjnemu.
