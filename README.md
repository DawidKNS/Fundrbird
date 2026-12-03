# Rolnopol – framework testów automatycznych

Framework testów UI, API i integracji frontendu na mockach dla aplikacji
[Rolnopol](https://github.com/jaktestowac/rolnopol) (zarządzanie gospodarstwem rolnym).

**Stack:** Playwright · TypeScript (strict) · Page Object Model · fixtures · faker · Allure 3 ·
ESLint · Prettier · husky + lint-staged · GitHub Actions

---

## Szybki start

Wymagania: **Node.js 22+**, Git.

```bash
npm ci                                   # zależności + hook pre-commit
npx playwright install chromium webkit   # przeglądarki
npm run app:install                      # pobiera Rolnopol (przypięta wersja) do .rolnopol/
npm test                                 # Playwright sam uruchamia aplikację i testy
```

Nie trzeba ręcznie uruchamiać aplikacji ani tworzyć pliku `.env`: domyślne wartości
wystarczą, a `webServer` w `playwright.config.ts` startuje aplikację (lub używa już
działającej na `localhost:3000`).

Raporty:

```bash
npm run report          # raport HTML Playwrighta
npm run allure:report   # raport Allure (bez Javy)
```

## Komendy

| Komenda                                               | Co robi                                               |
| ----------------------------------------------------- | ----------------------------------------------------- |
| `npm test`                                            | wszystkie testy, wszystkie projekty                   |
| `npm run test:api`                                    | tylko testy API (bez przeglądarki)                    |
| `npm run test:chromium`                               | API + UI w Chromium – najszybsza pełna weryfikacja    |
| `npm run test:e2e` / `test:mocked`                    | ścieżki E2E / frontend na mockach                     |
| `npm run test:smoke` / `test:critical`                | po priorytecie (tagi)                                 |
| `npm run test:headed` / `test:ui-mode` / `test:debug` | tryby deweloperskie                                   |
| `npm run app:install` / `app:start`                   | instalacja / ręczny start aplikacji w trybie testowym |
| `npm run check`                                       | typecheck + ESLint + Prettier (to samo co w CI)       |

## Scenariusze testowe

| #   | Warstwa             | Plik                                          | Scenariusz                                                                              |
| --- | ------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | UI E2E              | `tests/ui/registration.test.ts`               | Rejestracja → logowanie → profil z danymi nowego użytkownika                            |
| 2   | UI E2E              | `tests/ui/login.test.ts`                      | Błędne hasło (komunikat, brak sesji) · wylogowanie kończy sesję                         |
| 3   | UI E2E + API        | `tests/ui/financial.test.ts`                  | Dodanie przychodu formularzem → saldo, podsumowanie, historia + weryfikacja stanu w API |
| 4   | API                 | `tests/api/auth.test.ts`                      | Rejestracja/logowanie, 401 przy złym haśle i bez tokenu, 409 przy zajętym emailu        |
| 5   | API                 | `tests/api/financial.test.ts`                 | Reguły salda: przychód/wydatek, statystyki, zakaz debetu, przychód wymaga karty         |
| 6   | API                 | `tests/api/fields.test.ts`                    | CRUD pól uprawnych · walidacja danych (znany błąd)                                      |
| 7   | Frontend na mockach | `tests/ui-mocked/financial-dashboard.test.ts` | Format kwot pl-PL, paginacja w zapytaniu, strata netto, awaria API, pusty stan          |
| 8   | API (izolowany)     | `tests/isolated/account-deletion.test.ts`     | Usunięcie konta nie może ujawnić danych kolejnemu użytkownikowi (znany błąd)            |

Testy UI biegną w 2 projektach: Chromium i WebKit (silniki Chrome/Edge i Safari).

Dlaczego te scenariusze: moduł finansowy i autoryzacja to obszary o największym ryzyku
biznesowym (pieniądze, dostęp do danych). Każda warstwa testuje to, co jej najlepiej wychodzi:

- **API** – reguły biznesowe i kontrakty (statusy, komunikaty, salda). Szybkie i precyzyjne.
- **UI E2E** – kilka krytycznych ścieżek użytkownika na prawdziwym backendzie.
- **Frontend na mockach** – prezentacja danych i stany brzegowe trudne do wywołania na
  prawdziwym backendzie (duże kwoty, strata, błąd 500), w sposób deterministyczny.

## Architektura

```
tests  ──►  fixtures (utils/lib)  ──►  Page Objects (pages)   ──►  Playwright Page
                                  ├─►  klienci API (api)       ──►  ApiClient (utils/helpers)
                                  ├─►  mocki API (utils/mocks)
                                  └─►  dane testowe (data)
                    konfiguracja (config) – jedno źródło prawdy dla wszystkich warstw
```

Testy importują wyłącznie `test`/`expect` z `@lib/base-tests` i dostają wszystko przez
fixture'y. Nie tworzą obiektów, nie znają URL-i ani selektorów.

### Struktura projektu

```
api/
  clients/          AuthApi, UsersApi, FinancialApi, FieldsApi – endpointy domenowe
  models/           typy żądań/odpowiedzi (wspólne dla klientów, mocków i asercji)
config/
  env.ts            ładowanie opcjonalnego .env
  app-test-config.ts  środowiska (TEST_ENV) i rozwiązana konfiguracja
data/
  factories/        generatory danych (faker): użytkownik, transakcja, pole
  static/           tagi, testowa karta płatnicza
  message/          komunikaty aplikacji (API i UI)
  mocks/            buildery odpowiedzi API dla mocków
pages/
  base.page.ts      ścieżka, navigateTo(), expectToBeOpened(), komponenty wspólne
  components/       HeaderComponent, NotificationComponent, TransactionFormComponent
  *.page.ts         LoginPage, RegisterPage, ProfilePage, FinancialPage
utils/
  lib/base-tests.ts mergeTests – jedyny punkt importu w testach
  lib/fixtures/     options → api → test-data · mocks · page-objects
  mocks/            ApiMock (baza), FinancialApiMock, SessionMock
  helpers/          ApiClient, asercje API, formatowanie kwot, sesja przez cookies
  global-setup.ts   healthcheck + reset bazy przed testami
scripts/            instalacja i start aplikacji (cross-platform, Node)
tests/
  api/ · ui/ · ui-mocked/ · isolated/
```

### Kluczowe decyzje

**Page Object Model z komponentami.** Lokatory są pogrupowane w `elements` i `buttons`,
a metody opisują intencję użytkownika (`addTransaction`, `login`), nie pojedyncze kliknięcia.
Asercje dotyczące strony to metody `expect*()`, dzięki czemu testy czytają się jak scenariusz.
Elementy powtarzalne (nawigacja, powiadomienia, formularz transakcji) są osobnymi komponentami.

**Lokatory.** Kolejność preferencji: `data-testid` (logowanie, rejestracja, profil), potem
role ARIA (`getByRole("alert")`, `getByRole("navigation")`), a na końcu stabilne `id`.
Strona finansów nie ma `data-testid` ani powiązanych etykiet, więc tam używane są `id`,
z komentarzem wyjaśniającym ten wybór.

**Dwa poziomy klientów API.** Metody surowe (`register()`) zwracają `APIResponse` i służą
testom API do sprawdzania statusów i błędów. Metody-kroki (`registerUser()`) zawierają
asercję sukcesu i zwracają otypowane dane, więc fixture'y i testy UI mogą przygotować
stan jednym wywołaniem. Token jest przekazywany per request, dzięki czemu klient jest
bezstanowy i jeden kontekst obsługuje wielu użytkowników.

**Przygotowanie stanu przez API, weryfikacja w UI.** Testy UI logują się przez API
(fixture `authenticatedUser` ustawia ciasteczka sesji), a dane tworzą przez API. Formularz
logowania jest testowany osobno, więc nie ma potrzeby klikać go w każdym teście. Test
dodania transakcji dodatkowo sprawdza w API, czy UI pokazuje to, co faktycznie zapisano.

**Mocki typowane modelami API.** `FinancialApiMock` przechwytuje endpointy po ścieżce,
odpowiada kopertą w formacie aplikacji i zapamiętuje zapytania (test sprawdza parametry
paginacji). Buildery w `data/mocks` używają typów z `api/models`, więc zmiana kontraktu
API kończy się błędem kompilacji mocków zamiast cichego rozjazdu.

**Deterministyczne środowisko przeglądarki.** Ustawione są `locale: pl-PL` i
`timezoneId: Europe/Warsaw`, bo frontend formatuje kwoty i daty według locale.
Oczekiwane kwoty liczy `formatRol()` (Intl): polski format ma nieoczywiste reguły,
np. twardą spację jako separator tysięcy i brak separatora w liczbach 4-cyfrowych.

### Konfiguracja środowisk

| Zmienna        | Domyślnie               | Opis                                                                      |
| -------------- | ----------------------- | ------------------------------------------------------------------------- |
| `TEST_ENV`     | `local`                 | `local` – Playwright uruchamia aplikację; `remote` – działa gdzie indziej |
| `BASE_URL`     | `http://localhost:3000` | adres aplikacji (wymagany dla `remote`)                                   |
| `ROLNOPOL_REF` | przypięty commit        | wersja aplikacji instalowana przez `app:install`                          |

Wartości można podać w `.env` (wzór: `.env.example`) albo jako zmienne środowiskowe.
Nowe środowisko to jeden wpis w `config/app-test-config.ts`. Przykład testów na
instancji z Dockera:

```bash
docker run -p 3000:3000 -d jaktestowac/rolnopol
TEST_ENV=remote BASE_URL=http://localhost:3000 npm test
```

### Dane testowe

- **Izolacja przez unikalne dane.** Każdy test dostaje własnego, świeżo zarejestrowanego
  użytkownika (fixture `registeredUser`, generowany przez faker). Testy nie współdzielą
  stanu, więc mogą biec w pełni równolegle (`fullyParallel`).
- **Czysty stan na starcie.** Aplikacja działa w trybie `NODE_ENV=test`, który przy
  starcie przywraca bazę do stanu bazowego. `global-setup` dodatkowo resetuje bazę
  (tylko lokalnie), także gdy Playwright użył już działającej instancji.
- **Bez usuwania kont po teście.** To decyzja wynikająca ze znalezionego błędu
  (patrz niżej): usunięcie konta powoduje przejęcie jego danych przez kolejnego użytkownika.
- **Testy destrukcyjne w izolacji.** Projekt `isolated` jest teardownem pozostałych
  projektów, więc startuje dopiero po nich. Uwaga: jako teardown uruchamia się zawsze,
  także przy filtrowaniu (`--grep`, `--project`). To jeden szybki test API.

### Raportowanie

- **Lokalnie:** `list` (konsola), HTML Playwrighta i Allure 3 (kroki `test.step`,
  tagi, adnotacje znanych błędów, informacje o środowisku).
- **Przy błędzie:** screenshot, wideo i trace. Logi aplikacji trafiają do `logs/rolnopol.log`,
  żeby nie zaśmiecać wyniku testów (aplikacja loguje też oczekiwane błędy).
- **CI:** adnotacje GitHub, raporty blob z shardów scalane w jeden raport HTML oraz raport
  Allure (artefakty workflow).

## Jakość i CI

- **TypeScript strict** z aliasami ścieżek (`@pages/*`, `@api/*`, `@dataFactory/*`, …).
- **ESLint** (typescript-eslint, eslint-plugin-playwright, unicorn, jsdoc). Reguły Playwrighta
  blokują m.in. `test.only`, `waitForTimeout`, brak `await` i `force: true`. Zakaz logiki
  warunkowej dotyczy testów, a nie Page Objectów.
- **Prettier** + **husky/lint-staged**: pre-commit formatuje i lintuje zmienione pliki.
- **GitHub Actions** (`.github/workflows/tests.yml`): job jakości (`npm run check`), testy
  w 2 shardach równolegle, potem scalenie raportów HTML i Allure. W CI włączone są
  `retries: 2`, `forbidOnly` i 2 workery na shard.

## Znalezione błędy aplikacji

Podczas pisania testów znalazłem trzy błędy w aplikacji. Każdy jest udokumentowany
testem z `test.fail()` i adnotacją `known-bug`. Taki test przechodzi, dopóki błąd istnieje.
Gdy błąd zostanie naprawiony, test „nieoczekiwanie przejdzie” i zasygnalizuje,
że trzeba zdjąć oznaczenie.

1. **Wyciek danych finansowych po usunięciu konta (krytyczny).** Nowe konto dostaje
   `id = max(id) + 1`, a usunięcie konta nie usuwa jego danych finansowych. Kolejny
   zarejestrowany użytkownik dostaje to samo id i widzi cudze saldo oraz historię transakcji.
   Test: `tests/isolated/account-deletion.test.ts`.
2. **Logowanie przez formularz nie działa w Safari/WebKit po HTTP.** `storage.js` dokleja
   do ciasteczek `secure=false`. Przeglądarki traktują sam atrybut `Secure` jako ustawiony,
   niezależnie od wartości. Chromium akceptuje takie ciasteczka na `localhost`, WebKit je
   odrzuca, więc frontend zgłasza „Authentication failed to set properly”.
   Test: `tests/ui/registration.test.ts` (oczekiwany błąd tylko w WebKit).
3. **Brak walidacji pól uprawnych.** `POST /fields` przyjmuje pustą nazwę i ujemną
   powierzchnię (201 zamiast 400). Test: `tests/api/fields.test.ts`.

Dodatkowo (bez osobnego testu): na stronie profilu dwa przyciski mają `id="logout-btn"`,
a obsługa jest podpinana przez `getElementById`. Przycisk w nagłówku profilu bywa przez
to martwy (race condition, zaobserwowane na emulacji mobilnej Chrome). Testy wylogowują się więc przez
menu nawigacji.

## Założenia i ograniczenia

- **Przypięta wersja aplikacji** (commit w `scripts/install-app.mjs`). Testy lokalnie i w CI
  biegną na tym samym kodzie. Aktualizacja wersji to świadoma zmiana `ROLNOPOL_REF`.
- **Tryb `NODE_ENV=test`** wyłącza rate limiting aplikacji (100 zapytań / 30 s na IP).
  Bez tego testy równoległe dostawałyby 429. Na środowisku `remote` trzeba to uwzględnić.
- **Zakres** obejmuje autoryzację, finanse i pola uprawne. Pozostałe moduły aplikacji
  (marketplace, messenger, gRPC, WebSockety) są poza zakresem zadania.
- **Przeglądarki:** Chromium i WebKit pokrywają silniki Chrome/Edge i Safari; to drugie
  wyłapało realny błąd (pkt 2 w „Znalezione błędy”). Firefox i emulacja mobilna
  (`devices["Pixel 7"]`, `devices["iPhone 15"]`) nie są wymagane w zadaniu i wydłużałyby
  przebieg bez pokrycia nowych scenariuszy. Każda z nich to jeden wpis w `projects`,
  a `HeaderComponent` obsługuje już menu mobilne.

## Dalszy rozwój

- walidacja kontraktów API schematem (np. zod / OpenAPI z `/schema/openapi.json`),
- testy wizualne kluczowych widoków (`toHaveScreenshot`),
- testy dostępności (`@axe-core/playwright`),
- publikacja raportu Allure z historią na GitHub Pages.
