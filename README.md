# Rolnopol – framework testów automatycznych

Projekt zawiera testy automatyczne aplikacji [Rolnopol](https://github.com/jaktestowac/rolnopol).
Rolnopol to aplikacja do zarządzania gospodarstwem rolnym. Testy sprawdzają interfejs (UI),
API oraz działanie frontendu na zamockowanych danych.

**Narzędzia:** Playwright · TypeScript (strict) · Page Object Model · fixtures · faker ·
Allure 3 · ESLint · Prettier · husky + lint-staged · GitHub Actions

[![Testy](https://github.com/DawidKNS/Fundrbird/actions/workflows/tests.yml/badge.svg)](https://github.com/DawidKNS/Fundrbird/actions/workflows/tests.yml)

**📊 Raporty z ostatniego przebiegu na `main`:**
[strona z raportami](https://dawidkns.github.io/Fundrbird/) ·
[Allure](https://dawidkns.github.io/Fundrbird/allure/) ·
[Playwright](https://dawidkns.github.io/Fundrbird/playwright/)

---

## Szybki start

Wymagania: **Node.js 22+** i Git.

```bash
npm ci                                   # instaluje zależności i hook pre-commit
npx playwright install chromium webkit   # instaluje przeglądarki
npm run app:install                      # pobiera aplikację Rolnopol do katalogu .rolnopol/
npm test                                 # uruchamia aplikację i testy
```

Nie musisz ręcznie uruchamiać aplikacji. Nie musisz też tworzyć pliku `.env`, bo wartości
domyślne wystarczą. Playwright sam uruchamia aplikację przed testami. Jeśli aplikacja już
działa na `localhost:3000`, Playwright użyje tej instancji.

Raporty lokalne:

```bash
npm run report          # raport HTML Playwrighta
npm run allure:report   # raport Allure (nie wymaga Javy)
```

Raporty z CI są publikowane na [GitHub Pages](https://dawidkns.github.io/Fundrbird/).
Nie trzeba niczego uruchamiać, żeby je zobaczyć.

## Komendy

| Komenda                                               | Co robi                                                |
| ----------------------------------------------------- | ------------------------------------------------------ |
| `npm test`                                            | uruchamia wszystkie testy we wszystkich projektach     |
| `npm run test:api`                                    | uruchamia tylko testy API (bez przeglądarki)           |
| `npm run test:chromium`                               | uruchamia testy API i UI w Chromium (najszybsza opcja) |
| `npm run test:e2e` / `test:mocked`                    | uruchamia testy E2E / testy frontendu na mockach       |
| `npm run test:smoke` / `test:critical`                | uruchamia testy z wybranym tagiem                      |
| `npm run test:headed` / `test:ui-mode` / `test:debug` | tryby do pracy nad testami                             |
| `npm run app:install` / `app:start`                   | instaluje aplikację / uruchamia ją ręcznie             |
| `npm run check`                                       | sprawdza typy, ESLint i Prettier (to samo co w CI)     |

## Scenariusze testowe

| #   | Rodzaj              | Plik                                          | Co sprawdza                                                                         |
| --- | ------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | UI E2E              | `tests/ui/registration.test.ts`               | Rejestracja, logowanie i profil nowego użytkownika                                  |
| 2   | UI E2E              | `tests/ui/login.test.ts`                      | Błędne hasło (komunikat, brak sesji) oraz wylogowanie                               |
| 3   | UI E2E + API        | `tests/ui/financial.test.ts`                  | Dodanie przychodu w formularzu: saldo, podsumowanie, historia i zapis w API         |
| 4   | UI E2E              | `tests/ui/navigation.test.ts`                 | Przejścia między stroną główną, logowaniem i rejestracją przez linki                |
| 5   | API                 | `tests/api/auth.test.ts`                      | Rejestracja i logowanie, błąd 401 (złe hasło, brak tokenu), błąd 409 (zajęty email) |
| 6   | API                 | `tests/api/financial.test.ts`                 | Zasady salda: przychód, wydatek, statystyki, brak debetu, wymagana karta            |
| 7   | API                 | `tests/api/fields.test.ts`                    | Dodanie, edycja i usunięcie pola uprawnego oraz walidacja danych (znany błąd)       |
| 8   | Frontend na mockach | `tests/ui-mocked/financial-dashboard.test.ts` | Polski format kwot, paginacja, strata, błąd API, pusta historia                     |
| 9   | API (izolowany)     | `tests/isolated/account-deletion.test.ts`     | Dane usuniętego konta nie trafiają do nowego użytkownika (znany błąd)               |

Testy UI działają w dwóch przeglądarkach: Chromium (silnik Chrome i Edge) i WebKit
(silnik Safari).

**Dlaczego te scenariusze?** Finanse i logowanie to obszary o największym ryzyku.
Błąd w nich oznacza utratę pieniędzy albo dostęp do cudzych danych. Każdy rodzaj testu
ma inne zadanie:

- **Testy API** sprawdzają zasady biznesowe: statusy odpowiedzi, komunikaty i salda.
  Są szybkie i dokładne.
- **Testy UI E2E** sprawdzają kilka najważniejszych ścieżek użytkownika na prawdziwym
  backendzie.
- **Testy na mockach** sprawdzają, jak strona pokazuje dane. Mocki pozwalają łatwo
  wywołać przypadki trudne do uzyskania na prawdziwym backendzie, np. duże kwoty,
  stratę albo błąd 500. Wynik jest zawsze taki sam.

## Architektura

```
tests  ──►  fixtures (utils/lib)  ──►  Page Objects (pages)   ──►  Playwright Page
                                  ├─►  klienci API (api)       ──►  ApiClient (utils/helpers)
                                  ├─►  mocki API (utils/mocks)
                                  └─►  dane testowe (data)
                    konfiguracja (config) – wspólna dla wszystkich warstw
```

Testy importują tylko `test` i `expect` z `@lib/base-tests`. Wszystko inne dostają przez
fixture'y. Testy nie tworzą obiektów i nie znają adresów URL ani selektorów.

### Struktura projektu

```
api/
  clients/            klienci API: AuthApi, UsersApi, FinancialApi, FieldsApi
  models/             typy żądań i odpowiedzi (używają ich klienci, mocki i asercje)
config/
  env.ts              wczytuje opcjonalny plik .env
  app-test-config.ts  definiuje środowiska (TEST_ENV) i konfigurację uruchomienia
data/
  factories/          generatory danych (faker): użytkownik, transakcja, pole
  static/             tagi i testowa karta płatnicza
  message/            komunikaty aplikacji (z API i z UI)
  mocks/              gotowe odpowiedzi API dla mocków
pages/
  base.page.ts        klasa bazowa: ścieżka, navigateTo(), expectToBeOpened()
  components/         HeaderComponent, NotificationComponent, TransactionFormComponent
  *.page.ts           HomePage, LoginPage, RegisterPage, ProfilePage, FinancialPage
utils/
  lib/base-tests.ts   łączy fixture'y; jedyny import w testach
  lib/fixtures/       fixture'y: options, api, test-data, mocks, page-objects
  mocks/              mocki API: ApiMock (baza), FinancialApiMock, SessionMock
  helpers/            ApiClient, asercje API, formatowanie kwot, sesja przez cookies
  global-setup.ts     sprawdza, czy aplikacja działa, i czyści bazę przed testami
scripts/              instalacja i uruchamianie aplikacji (działa na każdym systemie)
tests/
  api/ · ui/ · ui-mocked/ · isolated/
```

### Najważniejsze decyzje

**Page Object Model z komponentami.** Lokatory są podzielone na grupy `elements`, `buttons`
i `links`.
Metody opisują działanie użytkownika, np. `addTransaction` albo `login`, a nie pojedyncze
kliknięcia. Asercje dotyczące strony są w metodach `expect*()`. Dzięki temu test czyta się
jak scenariusz. Elementy wspólne dla wielu stron (nawigacja, powiadomienia, formularz
transakcji) są osobnymi komponentami.

**Lokatory.** Pierwszym wyborem jest `data-testid`. To jawna umowa z programistami:
atrybut istnieje tylko dla testów, więc nie zmienia się razem z wyglądem ani tekstami
na stronie. Gdy elementu nie da się znaleźć po `data-testid`, wybieram kolejny lokator
z tabeli.

| Kolejność | Lokator              | Kiedy                                             | Przykład w projekcie                      |
| --------- | -------------------- | ------------------------------------------------- | ----------------------------------------- |
| 1         | `getByTestId`        | element ma `data-testid`                          | logowanie, rejestracja, profil, nagłówek  |
| 2         | `getByRole` + `name` | brak `data-testid`, element ma rolę i nazwę       | powiadomienia, przycisk „Add Transaction” |
| 3         | `getByText`          | brak roli, ale jest widoczny tekst                | kafelek typu transakcji „Income”          |
| 4         | `id` (CSS)           | ostateczność: brak `data-testid`, roli i etykiety | pola formularza transakcji, kafelki salda |

Gdy `data-testid` się powtarza, zawężam lokator do kontenera. Przykład: `logout-btn`
jest w nagłówku i na karcie profilu, więc szukam go tylko w nagłówku. Nie używam XPath,
klas CSS od wyglądu ani `nth()`. Każde użycie `id` ma w kodzie komentarz z wyjaśnieniem.

**Bezpośrednie otwieranie stron.** Testy otwierają testowaną stronę przez `page.goto`,
a nie przez klikanie w menu. Test logowania sprawdza logowanie. Jeśli zepsuje się link
w menu, obleje tylko test nawigacji, a nie wszystkie testy naraz. Linki między stronami
sprawdza osobny test `tests/ui/navigation.test.ts`.

**Dwa rodzaje metod w klientach API.** Metody podstawowe, np. `register()`, zwracają
surową odpowiedź. Testy API sprawdzają w niej status i komunikat błędu. Metody pomocnicze,
np. `registerUser()`, same sprawdzają, czy operacja się udała, i zwracają gotowe dane.
Używają ich fixture'y i testy UI do szybkiego przygotowania danych. Token jest podawany
przy każdym zapytaniu. Dzięki temu jeden klient może obsłużyć wielu użytkowników.

**Dane przygotowane przez API, sprawdzenie w UI.** Testy UI nie logują się przez formularz.
Fixture `authenticatedUser` loguje użytkownika przez API i ustawia ciasteczka sesji.
Dane testowe też powstają przez API. Formularz logowania ma osobny test. Test dodania
transakcji sprawdza dodatkowo w API, czy dane w UI zgadzają się z danymi w bazie.

**Mocki zgodne z typami API.** `FinancialApiMock` przechwytuje zapytania do wybranych
endpointów. Zwraca odpowiedź w takim samym formacie jak aplikacja. Zapamiętuje też
zapytania, więc test może sprawdzić parametry paginacji. Dane mocków używają typów
z `api/models`. Jeśli zmieni się format API, mocki przestaną się kompilować. Błąd będzie
widoczny od razu.

**Stałe ustawienia przeglądarki.** Przeglądarka ma ustawiony język `pl-PL` i strefę
czasową `Europe/Warsaw`. Frontend formatuje kwoty i daty według tych ustawień.
Oczekiwane kwoty oblicza funkcja `formatRol()`, która korzysta z `Intl`. Polski format
ma nietypowe zasady. Separatorem tysięcy jest twarda spacja, a liczby czterocyfrowe
nie mają separatora.

### Konfiguracja środowisk

| Zmienna        | Wartość domyślna        | Opis                                                                              |
| -------------- | ----------------------- | --------------------------------------------------------------------------------- |
| `TEST_ENV`     | `local`                 | `local`: Playwright uruchamia aplikację; `remote`: aplikacja działa gdzie indziej |
| `BASE_URL`     | `http://localhost:3000` | adres aplikacji (wymagany dla `remote`)                                           |
| `ROLNOPOL_REF` | przypięty commit        | wersja aplikacji, którą instaluje `app:install`                                   |

Wartości można ustawić w pliku `.env` (wzór jest w `.env.example`) albo jako zmienne
środowiskowe. Nowe środowisko dodaje się jednym wpisem w `config/app-test-config.ts`.

Przykład: testy na aplikacji uruchomionej w Dockerze.

```bash
docker run -p 3000:3000 -d jaktestowac/rolnopol
TEST_ENV=remote BASE_URL=http://localhost:3000 npm test
```

### Dane testowe

- **Każdy test ma własne dane.** Każdy test dostaje nowego użytkownika (fixture
  `registeredUser`, dane z faker). Testy nie korzystają ze wspólnych danych. Dlatego
  mogą działać równolegle (`fullyParallel`).
- **Czysta baza na starcie.** Aplikacja działa w trybie `NODE_ENV=test`. W tym trybie
  przywraca bazę do stanu początkowego przy każdym starcie. Dodatkowo `global-setup`
  czyści bazę przed testami. Robi to tylko lokalnie, także wtedy, gdy aplikacja już działała.
- **Konta nie są usuwane po teście.** Powodem jest błąd aplikacji opisany niżej.
  Po usunięciu konta jego dane przechodzą na następnego użytkownika.
- **Testy usuwające dane działają osobno.** Projekt `isolated` uruchamia się dopiero
  po wszystkich pozostałych testach (jako `teardown`). Uwaga: ten projekt uruchamia się
  zawsze, także z filtrami `--grep` i `--project`. Zawiera jeden szybki test API.

### Raporty

- **Lokalnie:** wynik w konsoli, raport HTML Playwrighta i raport Allure 3. Allure pokazuje
  kroki testów, tagi, znane błędy i informacje o środowisku.
- **Gdy test nie przejdzie:** zapisywany jest zrzut ekranu, nagranie wideo i trace.
  Logi aplikacji trafiają do pliku `logs/rolnopol.log`. Dzięki temu nie zaśmiecają
  wyniku testów, bo aplikacja zapisuje w logach także błędy oczekiwane w testach.
- **W CI:** błędy są widoczne bezpośrednio na GitHubie. Raporty z obu części testów
  (shardów) są łączone w jeden raport HTML. Powstaje też raport Allure. Oba raporty można
  pobrać z wyników workflow.
- **GitHub Pages:** po każdym przebiegu na gałęzi `main` oba raporty są publikowane na
  stronie <https://dawidkns.github.io/Fundrbird/>. Link pojawia się też na stronie przebiegu
  w GitHub Actions. Raport Allure pokazuje historię wyników z poprzednich przebiegów.
  Raporty z pull requestów nie są publikowane, żeby nie nadpisały raportu z `main`.

## Jakość kodu i CI

- **TypeScript w trybie strict** z aliasami ścieżek, np. `@pages/*`, `@api/*`.
- **ESLint** z regułami dla TypeScript i Playwrighta. Reguły blokują m.in. `test.only`,
  `waitForTimeout`, brak `await` i `force: true`. Zakaz instrukcji warunkowych dotyczy
  tylko testów, a nie Page Objectów.
- **JSDoc** jest wymagany w warstwach wspólnych: Page Objectach, klientach API, mockach
  i helperach. Pilnuje tego reguła ESLint `jsdoc/require-jsdoc`. Opis metody podpowiada
  się w IDE. Testy nie potrzebują JSDoc, bo opisuje je tytuł.
- **Prettier** formatuje kod. **husky** i **lint-staged** przed każdym commitem formatują
  i sprawdzają zmienione pliki.
- **GitHub Actions** (`.github/workflows/tests.yml`) najpierw sprawdza jakość kodu
  (`npm run check`). Potem uruchamia testy w dwóch równoległych częściach (shardach).
  Na końcu łączy raporty HTML i Allure. W CI testy mają 2 ponowienia (`retries`),
  a `test.only` blokuje uruchomienie.

## Znalezione błędy aplikacji

Podczas pisania testów znalazłem trzy błędy w aplikacji. Każdy błąd ma test oznaczony
`test.fail()` i adnotacją `known-bug`. Taki test przechodzi, dopóki błąd istnieje.
Gdy ktoś naprawi błąd, test zgłosi to jako nieoczekiwany wynik. To sygnał, że trzeba
usunąć oznaczenie.

1. **Wyciek danych finansowych po usunięciu konta (błąd krytyczny).** Nowe konto dostaje
   numer `id = max(id) + 1`. Usunięcie konta nie usuwa jego danych finansowych.
   Następny zarejestrowany użytkownik dostaje ten sam numer `id`. Widzi wtedy cudze
   saldo i historię transakcji. Test: `tests/isolated/account-deletion.test.ts`.
2. **Logowanie przez formularz nie działa w Safari (WebKit) przez HTTP.** Plik
   `storage.js` dodaje do ciasteczek tekst `secure=false`. Przeglądarka nie czyta wartości
   tego atrybutu. Widzi tylko słowo `secure`, więc traktuje ciasteczko jako bezpieczne.
   Chromium przyjmuje takie ciasteczka na `localhost`, a WebKit je odrzuca. Frontend
   pokazuje wtedy błąd „Authentication failed to set properly”.
   Test: `tests/ui/registration.test.ts` (oczekiwany błąd tylko w WebKit).
3. **Brak walidacji pól uprawnych.** `POST /fields` przyjmuje pustą nazwę i ujemną
   powierzchnię. Zwraca status 201 zamiast 400. Test: `tests/api/fields.test.ts`.

Jest też czwarty problem, bez osobnego testu. Na stronie profilu dwa przyciski mają
ten sam `id="logout-btn"`. Skrypty szukają przycisku przez `getElementById`, który zwraca
tylko pierwszy z nich. Dlatego przycisk wylogowania w nagłówku profilu czasem nie działa.
Zauważyłem to na emulacji telefonu w Chrome. Testy wylogowują się przez menu nawigacji.

## Założenia i ograniczenia

- **Stała wersja aplikacji.** Testy używają konkretnego commita aplikacji (ustawionego
  w `scripts/install-app.mjs`). Lokalnie i w CI testy działają na tym samym kodzie.
  Aby zmienić wersję, trzeba zmienić `ROLNOPOL_REF`.
- **Tryb `NODE_ENV=test` wyłącza limit zapytań.** Aplikacja domyślnie pozwala na
  100 zapytań na 30 sekund z jednego adresu IP. Bez tego trybu testy równoległe
  dostawałyby błąd 429. Na środowisku `remote` trzeba o tym pamiętać.
- **Zakres testów** obejmuje logowanie, finanse i pola uprawne. Inne moduły aplikacji
  (marketplace, komunikator, gRPC, WebSockety) nie są częścią zadania.
- **Przeglądarki.** Chromium i WebKit obejmują silniki Chrome, Edge i Safari. Testy
  w WebKit znalazły prawdziwy błąd (punkt 2 w „Znalezionych błędach”). Firefox i emulacja
  telefonów (`devices["Pixel 7"]`, `devices["iPhone 15"]`) nie są wymagane w zadaniu.
  Wydłużyłyby testy i nie sprawdzałyby nowych scenariuszy. Każdą z tych opcji można dodać
  jednym wpisem w `projects`. `HeaderComponent` obsługuje już menu na telefonach.

## Możliwy dalszy rozwój

- sprawdzanie formatu odpowiedzi API według schematu (np. zod albo OpenAPI
  z `/schema/openapi.json`),
- testy wizualne najważniejszych ekranów (`toHaveScreenshot`),
- testy dostępności (`@axe-core/playwright`).
