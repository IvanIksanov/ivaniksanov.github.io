/* Task catalogue for algorithms.html. Solutions are intentionally compact and runnable. */
window.ALGORITHM_LEVELS = {
  newbie: {
    label: 'Новичок',
    section: 'Старт: базовые конструкции',
    note: 'Циклы, условия, массивы и Map на понятных QA-сценариях. Это ещё не алгоритмические задачи, а уверенная база.',
    order: 0
  },
  easy: {
    label: 'Лёгкая',
    section: 'Алгоритмы: лёгкий уровень',
    note: 'Один проход по данным, Set/Map, два указателя и работа с сериями.',
    order: 1
  },
  medium: {
    label: 'Средняя',
    section: 'Алгоритмы: средний уровень',
    note: 'Хеш-таблицы, границы серий, переходы состояний и аккуратная обработка краевых случаев.',
    order: 2
  }
};

// Source order: tasks follow the order of the original code examples, simple first.
window.ALGORITHM_ORDER = [
  'filter-range',
  'first-error-break',
  'max-and-index',
  'response-growth',
  'service-errors',
  'critical-requests',
  'last-server-error',
  'slowest-error',
  'max-growth',
  'fastest-success',
  'recovery-after-error',
  'error-streak',
  'classify-requests',
  'request-health',
  'status-transitions',
  'success-streak',
  'error-streak-bounds',
  'request-headers',
  'status-frequency',
  'frequent-status',
  'division-concat',
  'product-status',
  'test-and-incidents',
  'palindrome-delete',
  'password-chars',
  'frequent-char',
  'first-unique-char',
  'longest-char-streak',
  'string-changes',
  'string-groups',
  'two-sum-brute',
  'pair-max-good',
  'first-duplicate',
  'single-number',
  'majority-element',
  'anagram',
  'ransom-note',
  'isomorphic',
  'duplicates-nearby-count',
  'intersection-common',
  'allowed-codes',
  'jewels-stones',
  'palindrome-basic',
  'reverse-array',
  'pair-two-pointers',
  'pair-difference',
  'min-common-value',
  'merge-sorted'
];

// Short "main idea" notes shown above the solution and as a comment in the code.
window.ALGORITHM_IDEAS = {
  'filter-range': 'Идём по массиву и печатаем только значения от 200 до 500.',
  'first-error-break': 'Останавливаемся на первом коде >= 400 через break.',
  'max-and-index': 'Запоминаем максимум и его индекс за один проход.',
  'response-growth': 'Сравниваем каждый элемент с предыдущим и считаем рост.',
  'service-errors': 'Один индекс связывает сервис, статус-код и время ответа.',
  'critical-requests': 'Критический запрос — 5xx и время больше 1000 мс.',
  'last-server-error': 'Не останавливаемся на первой ошибке, запоминаем последнюю.',
  'slowest-error': 'Среди ошибочных запросов ищем максимальное время.',
  'max-growth': 'Считаем разницу только там, где время выросло.',
  'fastest-success': 'Среди 2xx ищем минимальное время ответа.',
  'recovery-after-error': 'Ищем переход «ошибка → успешный 2xx».',
  'error-streak': 'Счётчик растёт на ошибках и сбрасывается на успехе.',
  'classify-requests': 'Проверяем условия от самого строгого к обычному.',
  'request-health': 'Сначала статус, потом время внутри 5xx и 2xx.',
  'status-transitions': 'Сравниваем соседние статусы и классифицируем переход.',
  'success-streak': 'Счётчик растёт на 2xx и сбрасывается на остальных.',
  'error-streak-bounds': 'Запоминаем конец лучшей серии, начало вычисляем.',
  'request-headers': 'Map хранит заголовки, get и containsKey дают ответ.',
  'status-frequency': 'Map считает частоту каждого статус-кода.',
  'frequent-status': 'При равенстве частот выбираем меньший код.',
  'division-concat': 'Результат зависит от типов: числа или строки.',
  'product-status': 'Сначала проверяем наличие товара, потом его статус.',
  'test-and-incidents': 'Map переводит статусы в понятные уровни.',
  'palindrome-delete': 'Пробуем удалить каждый символ и проверяем палиндром.',
  'password-chars': 'Character.isDigit/isUpperCase/isLowerCase классифицируют символ.',
  'frequent-char': 'Map считает частоты; при равенстве — первый индекс.',
  'first-unique-char': 'Считаем частоты, затем ищем первый символ с count == 1.',
  'longest-char-streak': 'Сравниваем соседние символы и храним лучшую серию.',
  'string-changes': 'Считаем места, где соседние символы отличаются.',
  'string-groups': 'Новая группа начинается там, где символ изменился.',
  'two-sum-brute': 'Перебираем все пары i < j и проверяем сумму.',
  'pair-max-good': 'Для максимума перебираем пары, для хороших — равные значения.',
  'first-duplicate': 'Set помнит уже встреченные значения.',
  'single-number': 'XOR убирает пары, Map считает частоты.',
  'majority-element': 'Boyer-Moore: кандидат и баланс голосов.',
  'anagram': 'Считаем буквы и вычитаем их при проходе по второй строке.',
  'ransom-note': 'Считаем запас букв magazine и уменьшаем его.',
  'isomorphic': 'Проверяем соответствие в обе стороны.',
  'duplicates-nearby-count': 'Map хранит последний индекс, Set считает повторы.',
  'intersection-common': 'Set для уникальных, два указателя для пар.',
  'allowed-codes': 'Set даёт быструю проверку разрешённого кода.',
  'jewels-stones': 'Set драгоценных камней, затем проход по stones.',
  'palindrome-basic': 'Два указателя сходятся к центру.',
  'reverse-array': 'Меняем местами края, пока указатели не встретятся.',
  'pair-two-pointers': 'Сумма меньше target — двигаем left, больше — right.',
  'pair-difference': 'Разность меньше target — двигаем right, больше — left.',
  'min-common-value': 'Идём по двум массивам и ищем первое совпадение.',
  'merge-sorted': 'Берём меньший из двух текущих элементов.'
};

window.ALGORITHM_TASKS = [
  {
    id: 'filter-range',
    level: 'newbie',
    topic: 'Массивы',
    title: 'Отфильтровать значения в диапазоне',
    condition: 'Выведите из массива задержек только значения от 200 до 500 мс включительно. Покажите оба способа обхода: for-each и индексный for.',
    data: {
      java: 'int[] latencies = {90, 420, 180, 610, 250, 330};',
      python: 'latencies = [90, 420, 180, 610, 250, 330]'
    },
    java: `int[] latencies = {90, 420, 180, 610, 250, 330};

System.out.println("Способ 1:");
for (int latency : latencies) {
    if (latency >= 200 && latency <= 500) {
        System.out.println(latency);
    }
}

System.out.println("Способ 2:");
for (int i = 0; i < latencies.length; i++) {
    if (latencies[i] >= 200 && latencies[i] <= 500) {
        System.out.println(latencies[i]);
    }
}`,
    python: `latencies = [90, 420, 180, 610, 250, 330]

print("Способ 1:")
for latency in latencies:
    if 200 <= latency <= 500:
        print(latency)

print("Способ 2:")
for i in range(len(latencies)):
    if 200 <= latencies[i] <= 500:
        print(latencies[i])`
  },
  {
    id: 'first-error-break',
    level: 'newbie',
    topic: 'Циклы',
    title: 'Первая ошибка и остановка цикла',
    condition: 'Найдите первый статус-код от 400, выведите его индекс и значение. После первого совпадения остановите цикл через break.',
    data: {
      java: 'int[] statusCodes = {200, 201, 204, 404, 500, 200};',
      python: 'status_codes = [200, 201, 204, 404, 500, 200]'
    },
    java: `int[] statusCodes = {200, 201, 204, 404, 500, 200};

for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 400) {
        System.out.println("Индекс: " + i);
        System.out.println("Код: " + statusCodes[i]);
        break;
    }
}`,
    python: `status_codes = [200, 201, 204, 404, 500, 200]

for i in range(len(status_codes)):
    if status_codes[i] >= 400:
        print("Индекс:", i)
        print("Код:", status_codes[i])
        break`
  },
  {
    id: 'max-and-index',
    level: 'easy',
    topic: 'Массивы',
    title: 'Максимум и его индекс',
    condition: 'Найдите максимальное время ответа и его индекс без сортировки массива.',
    data: {
      java: 'int[] timings = {150, 420, 310, 890, 275, 640};',
      python: 'timings = [150, 420, 310, 890, 275, 640]'
    },
    java: `int[] timings = {150, 420, 310, 890, 275, 640};
int max = timings[0];
int maxIndex = 0;

for (int i = 0; i < timings.length; i++) {
    if (timings[i] > max) {
        max = timings[i];
        maxIndex = i;
    }
}

System.out.println("Максимальное время: " + max);
System.out.println("Индекс: " + maxIndex);`,
    python: `timings = [150, 420, 310, 890, 275, 640]
max_time = timings[0]
max_index = 0

for i in range(len(timings)):
    if timings[i] > max_time:
        max_time = timings[i]
        max_index = i

print("Максимальное время:", max_time)
print("Индекс:", max_index)`
  },
  {
    id: 'response-growth',
    level: 'newbie',
    topic: 'Массивы',
    title: 'Рост времени ответа',
    condition: 'Для массива времён ответа выведите каждую соседнюю пару и отметьте рост, если текущее значение больше предыдущего. В конце посчитайте количество ростов.',
    data: {
      java: 'int[] responseTimes = {120, 180, 150, 220, 220, 300};',
      python: 'response_times = [120, 180, 150, 220, 220, 300]'
    },
    java: `int[] responseTimes = {120, 180, 150, 220, 220, 300};
int count = 0;

for (int i = 1; i < responseTimes.length; i++) {
    if (responseTimes[i] > responseTimes[i - 1]) {
        System.out.println(responseTimes[i - 1] + " → " + responseTimes[i] + " рост");
        count++;
    } else {
        System.out.println(responseTimes[i - 1] + " → " + responseTimes[i] + " нет");
    }
}

System.out.println("Всего ростов: " + count);`,
    python: `response_times = [120, 180, 150, 220, 220, 300]
count = 0

for i in range(1, len(response_times)):
    if response_times[i] > response_times[i - 1]:
        print(response_times[i - 1], "→", response_times[i], "рост")
        count += 1
    else:
        print(response_times[i - 1], "→", response_times[i], "нет")

print("Всего ростов:", count)`
  },
  {
    id: 'service-errors',
    level: 'newbie',
    topic: 'Массивы',
    title: 'Ошибки сервисов по индексам',
    condition: 'Для каждого сервиса с кодом >= 400 выведите название и код. Затем выведите только те сервисы, где код >= 400 и время ответа больше 500 мс.',
    data: {
      java: 'String[] services = {"auth", "payments", "profile", "orders", "catalog"};\nint[] statusCodes = {200, 500, 404, 201, 503};\nint[] responseTimes = {120, 980, 450, 210, 1500};',
      python: 'services = ["auth", "payments", "profile", "orders", "catalog"]\nstatus_codes = [200, 500, 404, 201, 503]\nresponse_times = [120, 980, 450, 210, 1500]'
    },
    java: `String[] services = {"auth", "payments", "profile", "orders", "catalog"};
int[] statusCodes = {200, 500, 404, 201, 503};
int[] responseTimes = {120, 980, 450, 210, 1500};

for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 400) {
        System.out.println(services[i] + " → " + statusCodes[i]);
    }
}

System.out.println("Ошибки медленнее 500 мс:");
for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 400 && responseTimes[i] > 500) {
        System.out.println(services[i] + " → код " + statusCodes[i] + " → " + responseTimes[i] + " мс");
    }
}`,
    python: `services = ["auth", "payments", "profile", "orders", "catalog"]
status_codes = [200, 500, 404, 201, 503]
response_times = [120, 980, 450, 210, 1500]

for i in range(len(status_codes)):
    if status_codes[i] >= 400:
        print(services[i], "→", status_codes[i])

print("Ошибки медленнее 500 мс:")
for i in range(len(status_codes)):
    if status_codes[i] >= 400 and response_times[i] > 500:
        print(services[i], "→ код", status_codes[i], "→", response_times[i], "мс")`
  },
  {
    id: 'critical-requests',
    level: 'newbie',
    topic: 'Массивы',
    title: 'Критические запросы и первый медленный успех',
    condition: 'Посчитайте запросы с кодом 5xx и временем больше 1000 мс. Выведите каждый критический запрос и общее количество. Затем найдите первый успешный 2xx-запрос медленнее 1000 мс.',
    data: {
      java: 'String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};\nint[] statusCodes = {404, 503, 500, 200, 502, 401};\nint[] responseTimes = {4200, 800, 1500, 7000, 2200, 3100};',
      python: 'endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]\nstatus_codes = [404, 503, 500, 200, 502, 401]\nresponse_times = [4200, 800, 1500, 7000, 2200, 3100]'
    },
    java: `String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};
int[] statusCodes = {404, 503, 500, 200, 502, 401};
int[] responseTimes = {4200, 800, 1500, 7000, 2200, 3100};

int critical = 0;
for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 500 && responseTimes[i] > 1000) {
        critical++;
        System.out.println(endpoints[i] + " → " + statusCodes[i] + " → " + responseTimes[i] + " мс");
    }
}
System.out.println("Всего критических ошибок: " + critical);

for (int i = 0; i < statusCodes.length; i++) {
    boolean success = statusCodes[i] >= 200 && statusCodes[i] < 300;
    if (success && responseTimes[i] > 1000) {
        System.out.println("Первый медленный успешный: " + endpoints[i] + " (" + responseTimes[i] + " мс)");
        break;
    }
}`,
    python: `endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]
status_codes = [404, 503, 500, 200, 502, 401]
response_times = [4200, 800, 1500, 7000, 2200, 3100]

critical = 0
for i in range(len(status_codes)):
    if status_codes[i] >= 500 and response_times[i] > 1000:
        critical += 1
        print(endpoints[i], "→", status_codes[i], "→", response_times[i], "мс")
print("Всего критических ошибок:", critical)

for i in range(len(status_codes)):
    success = 200 <= status_codes[i] < 300
    if success and response_times[i] > 1000:
        print("Первый медленный успешный:", endpoints[i], "(", response_times[i], "мс)")
        break`
  },
  {
    id: 'last-server-error',
    level: 'newbie',
    topic: 'Массивы',
    title: 'Последняя серверная ошибка',
    condition: 'Найдите последний запрос с серверной ошибкой (код >= 500) и выведите endpoint, код, время и индекс. Если ошибок нет, выведите сообщение.',
    data: {
      java: 'String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};\nint[] statusCodes = {503, 404, 500, 200, 502, 401};\nint[] responseTimes = {900, 1500, 700, 3200, 1100, 2500};',
      python: 'endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]\nstatus_codes = [503, 404, 500, 200, 502, 401]\nresponse_times = [900, 1500, 700, 3200, 1100, 2500]'
    },
    java: `String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};
int[] statusCodes = {503, 404, 500, 200, 502, 401};
int[] responseTimes = {900, 1500, 700, 3200, 1100, 2500};

int errorIndex = -1;
for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 500) {
        errorIndex = i;
    }
}

if (errorIndex != -1) {
    System.out.println("Последняя серверная ошибка:");
    System.out.println(endpoints[errorIndex]);
    System.out.println("Код: " + statusCodes[errorIndex]);
    System.out.println("Время: " + responseTimes[errorIndex] + " мс");
    System.out.println("Индекс: " + errorIndex);
} else {
    System.out.println("Серверных ошибок нет");
}`,
    python: `endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]
status_codes = [503, 404, 500, 200, 502, 401]
response_times = [900, 1500, 700, 3200, 1100, 2500]

error_index = -1
for i in range(len(status_codes)):
    if status_codes[i] >= 500:
        error_index = i

if error_index != -1:
    print("Последняя серверная ошибка:")
    print(endpoints[error_index])
    print("Код:", status_codes[error_index])
    print("Время:", response_times[error_index], "мс")
    print("Индекс:", error_index)
else:
    print("Серверных ошибок нет")`
  },
  {
    id: 'classify-requests',
    level: 'newbie',
    topic: 'Условия',
    title: 'Классификация запросов',
    condition: 'Классифицируйте каждый запрос: CRITICAL — 5xx и время > 1000 мс; ERROR — остальные 4xx; SLOW — 2xx и время > 1000 мс; OK — остальные. Выведите endpoint и класс.',
    data: {
      java: 'String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog"};\nint[] statusCodes = {200, 404, 500, 503, 201};\nint[] responseTimes = {1800, 400, 700, 2200, 300};',
      python: 'endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog"]\nstatus_codes = [200, 404, 500, 503, 201]\nresponse_times = [1800, 400, 700, 2200, 300]'
    },
    java: `String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog"};
int[] statusCodes = {200, 404, 500, 503, 201};
int[] responseTimes = {1800, 400, 700, 2200, 300};

for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 500 && responseTimes[i] > 1000) {
        System.out.println(endpoints[i] + " → CRITICAL");
    } else if (statusCodes[i] >= 400) {
        System.out.println(endpoints[i] + " → ERROR");
    } else if (responseTimes[i] > 1000) {
        System.out.println(endpoints[i] + " → SLOW");
    } else {
        System.out.println(endpoints[i] + " → OK");
    }
}`,
    python: `endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog"]
status_codes = [200, 404, 500, 503, 201]
response_times = [1800, 400, 700, 2200, 300]

for i in range(len(status_codes)):
    if status_codes[i] >= 500 and response_times[i] > 1000:
        label = "CRITICAL"
    elif status_codes[i] >= 400:
        label = "ERROR"
    elif response_times[i] > 1000:
        label = "SLOW"
    else:
        label = "OK"
    print(endpoints[i], "→", label)`
  },
  {
    id: 'request-health',
    level: 'newbie',
    topic: 'Условия',
    title: 'Детальный health-check запроса',
    condition: 'Разберите здоровье запроса по вложенным условиям: 5xx до 1500 мс — SERVER_ERROR, дольше — CRITICAL; 4xx — CLIENT_ERROR; 2xx до 1500 мс — OK, дольше — SLOW_SUCCESS; остальное — неизвестный статус.',
    data: {
      java: 'String[] endpoints = {"/a", "/b", "/c", "/d"};\nint[] statusCodes = {503, 502, 404, 200};\nint[] responseTimes = {100, 5000, 9000, 100};',
      python: 'endpoints = ["/a", "/b", "/c", "/d"]\nstatus_codes = [503, 502, 404, 200]\nresponse_times = [100, 5000, 9000, 100]'
    },
    java: `String[] endpoints = {"/a", "/b", "/c", "/d"};
int[] statusCodes = {503, 502, 404, 200};
int[] responseTimes = {100, 5000, 9000, 100};

for (int i = 0; i < statusCodes.length; i++) {
    int status = statusCodes[i];
    int time = responseTimes[i];
    String endpoint = endpoints[i];

    if (status >= 500 && status < 600) {
        if (time <= 1500) {
            System.out.println(endpoint + " → SERVER_ERROR");
        } else {
            System.out.println(endpoint + " → CRITICAL");
        }
    } else if (status >= 400 && status < 500) {
        System.out.println(endpoint + " → CLIENT_ERROR");
    } else if (status >= 200 && status < 300) {
        if (time <= 1500) {
            System.out.println(endpoint + " → OK");
        } else {
            System.out.println(endpoint + " → SLOW_SUCCESS");
        }
    } else {
        System.out.println(endpoint + " → Неизвестный статус-код");
    }
}`,
    python: `endpoints = ["/a", "/b", "/c", "/d"]
status_codes = [503, 502, 404, 200]
response_times = [100, 5000, 9000, 100]

for i in range(len(status_codes)):
    status = status_codes[i]
    time = response_times[i]
    endpoint = endpoints[i]

    if 500 <= status < 600:
        if time <= 1500:
            print(endpoint, "→ SERVER_ERROR")
        else:
            print(endpoint, "→ CRITICAL")
    elif 400 <= status < 500:
        print(endpoint, "→ CLIENT_ERROR")
    elif 200 <= status < 300:
        if time <= 1500:
            print(endpoint, "→ OK")
        else:
            print(endpoint, "→ SLOW_SUCCESS")
    else:
        print(endpoint, "→ Неизвестный статус-код")`
  },
  {
    id: 'request-headers',
    level: 'newbie',
    topic: 'Map',
    title: 'Заголовки запроса в Map',
    condition: 'Создайте Map с заголовками, прочитайте Content-Type, проверьте наличие X-Request-Id и Cookie, выведите количество заголовков и значение отсутствующего Cookie.',
    data: {
      java: 'Map<String, String> headers = new HashMap<>();',
      python: 'headers = {}'
    },
    java: `Map<String, String> headers = new HashMap<>();

headers.put("Content-Type", "text/plain");
headers.put("Accept", "text/plain");
headers.put("X-Request-Id", "req-002");

System.out.println("Content-Type: " + headers.get("Content-Type"));
System.out.println("Authorization: " + headers.get("Authorization"));
System.out.println("Есть X-Request-Id: " + headers.containsKey("X-Request-Id"));
System.out.println("Есть Cookie: " + headers.containsKey("Cookie"));
System.out.println("Всего заголовков: " + headers.size());
System.out.println("Cookie: " + headers.get("Cookie"));`,
    python: `headers = {}

headers["Content-Type"] = "text/plain"
headers["Accept"] = "text/plain"
headers["X-Request-Id"] = "req-002"

print("Content-Type:", headers.get("Content-Type"))
print("Authorization:", headers.get("Authorization"))
print("Есть X-Request-Id:", "X-Request-Id" in headers)
print("Есть Cookie:", "Cookie" in headers)
print("Всего заголовков:", len(headers))
print("Cookie:", headers.get("Cookie"))`
  },
  {
    id: 'product-status',
    level: 'newbie',
    topic: 'Map',
    title: 'Наличие и статусы товаров',
    condition: 'По Map статусов проверьте наличие товара и выведите его статус. Обработайте случаи «есть в наличии», «нет в наличии», «ожидается поставка», «брак» и отсутствующий товар.',
    data: {
      java: 'Map<String, String> stock = new HashMap<>();\nString[] products = {"iPhone Air", "iPhone 17 Pro", "iPhone 15", "iPhone 18 Pro Max"};',
      python: 'stock = {}\nproducts = ["iPhone Air", "iPhone 17 Pro", "iPhone 15", "iPhone 18 Pro Max"]'
    },
    java: `Map<String, String> stock = new HashMap<>();
stock.put("iPhone Air", "обнаружен брак");
stock.put("iPhone 18 Pro", "нет в наличии");
stock.put("iPhone 18 Pro Max", "ожидается поставка");
stock.put("iPhone 17 Pro", "есть в наличии");

String[] products = {"iPhone Air", "iPhone 17 Pro", "iPhone 15", "iPhone 18 Pro Max"};

for (String product : products) {
    String status = stock.get(product);

    if ("есть в наличии".equals(status)) {
        System.out.println(product + " — есть в наличии");
    } else if ("нет в наличии".equals(status)) {
        System.out.println(product + " — нет в наличии");
    } else if (!stock.containsKey(product)) {
        System.out.println(product + " — товар не найден");
    } else if ("ожидается поставка".equals(status)) {
        System.out.println(product + " — ожидается поставка");
    } else {
        System.out.println(product + " — неизвестный статус (" + status + ")");
    }
}`,
    python: `stock = {
    "iPhone Air": "обнаружен брак",
    "iPhone 18 Pro": "нет в наличии",
    "iPhone 18 Pro Max": "ожидается поставка",
    "iPhone 17 Pro": "есть в наличии",
}
products = ["iPhone Air", "iPhone 17 Pro", "iPhone 15", "iPhone 18 Pro Max"]

for product in products:
    status = stock.get(product)

    if status == "есть в наличии":
        print(product, "— есть в наличии")
    elif status == "нет в наличии":
        print(product, "— нет в наличии")
    elif product not in stock:
        print(product, "— товар не найден")
    elif status == "ожидается поставка":
        print(product, "— ожидается поставка")
    else:
        print(product, "— неизвестный статус (", status, ")")`
  },
  {
    id: 'test-and-incidents',
    level: 'newbie',
    topic: 'Map',
    title: 'Статусы тестов и инциденты сервисов',
    condition: 'По Map результатов тестов определите статус каждого теста, а по Map количества ошибок — уровень инцидента сервиса: STABLE, WARNING, ERROR, CRITICAL. Отдельно обработайте отсутствующие записи.',
    data: {
      java: 'Map<String, String> results = new HashMap<>();\nMap<String, Integer> errors = new HashMap<>();',
      python: 'results = {}\nerrors = {}'
    },
    java: `Map<String, String> results = new HashMap<>();
results.put("loginTest", "PASS");
results.put("paymentTest", "FAIL");
results.put("profileTest", "SKIPPED");
results.put("orderTest", "BROKEN");

String[] tests = {"profileTest", "paymentTest"};
for (String test : tests) {
    String status = results.get(test);

    if ("PASS".equals(status)) {
        System.out.println(test + " – успешно");
    } else if ("FAIL".equals(status)) {
        System.out.println(test + " – ошибка");
    } else if ("SKIPPED".equals(status)) {
        System.out.println(test + " – пропущен");
    } else if (!results.containsKey(test)) {
        System.out.println(test + " – тест не найден");
    } else {
        System.out.println(test + " – неизвестный статус (" + status + ")");
    }
}

Map<String, Integer> errors = new HashMap<>();
errors.put("auth", 0);
errors.put("payment", 3);
errors.put("orders", 4);
errors.put("profile", 9);
errors.put("catalog", 10);

String[] services = {"auth", "payment", "orders", "unknown", "catalog", "profile"};
for (String service : services) {
    if (!errors.containsKey(service)) {
        System.out.println(service + " – сервис не найден");
        continue;
    }

    int countError = errors.get(service);
    if (countError == 0) {
        System.out.println(service + " – STABLE");
    } else if (countError <= 3) {
        System.out.println(service + " – WARNING");
    } else if (countError <= 9) {
        System.out.println(service + " – ERROR");
    } else {
        System.out.println(service + " – CRITICAL");
    }
}`,
    python: `results = {
    "loginTest": "PASS",
    "paymentTest": "FAIL",
    "profileTest": "SKIPPED",
    "orderTest": "BROKEN",
}

tests = ["profileTest", "paymentTest"]
for test in tests:
    status = results.get(test)

    if status == "PASS":
        print(test, "– успешно")
    elif status == "FAIL":
        print(test, "– ошибка")
    elif status == "SKIPPED":
        print(test, "– пропущен")
    elif test not in results:
        print(test, "– тест не найден")
    else:
        print(test, "– неизвестный статус (", status, ")")

errors = {
    "auth": 0,
    "payment": 3,
    "orders": 4,
    "profile": 9,
    "catalog": 10,
}

services = ["auth", "payment", "orders", "unknown", "catalog", "profile"]
for service in services:
    if service not in errors:
        print(service, "– сервис не найден")
        continue

    count_error = errors[service]
    if count_error == 0:
        print(service, "– STABLE")
    elif count_error <= 3:
        print(service, "– WARNING")
    elif count_error <= 9:
        print(service, "– ERROR")
    else:
        print(service, "– CRITICAL")`
  },
  {
    id: 'password-chars',
    level: 'newbie',
    topic: 'Строки',
    title: 'Символы пароля и сравнение букв',
    condition: 'Посчитайте количество букв a/A и b/B, найдите победителя по количеству и выведите первый индекс победителя. Затем разберите строку пароля: заглавные, строчные, цифры и прочие символы.',
    data: {
      java: 'String text = "aBbaACbbAcaB";\nString password = "@A1b#Z9x";',
      python: 'text = "aBbaACbbAcaB"\npassword = "@A1b#Z9x"'
    },
    java: `String text = "aBbaACbbAcaB";
int countA = 0;
int countB = 0;
int firstIndexA = -1;
int firstIndexB = -1;

for (int i = 0; i < text.length(); i++) {
    char letter = text.charAt(i);

    if (letter == 'A' || letter == 'a') {
        countA++;
        if (firstIndexA == -1) firstIndexA = i;
    } else if (letter == 'B' || letter == 'b') {
        countB++;
        if (firstIndexB == -1) firstIndexB = i;
    }
}

System.out.println("A/a: " + countA);
System.out.println("B/b: " + countB);

if (countA == 0 && countB == 0) {
    System.out.println("Подходящих букв нет");
} else if (countA >= countB) {
    System.out.println("Победитель: A, первый индекс: " + firstIndexA);
} else {
    System.out.println("Победитель: B, первый индекс: " + firstIndexB);
}

String password = "@A1b#Z9x";
int digits = 0;
int upper = 0;
int lower = 0;
int other = 0;
int firstDigit = -1;

for (int i = 0; i < password.length(); i++) {
    char symbol = password.charAt(i);

    if (Character.isDigit(symbol)) {
        digits++;
        if (firstDigit == -1) firstDigit = i;
    } else if (Character.isUpperCase(symbol)) {
        upper++;
    } else if (Character.isLowerCase(symbol)) {
        lower++;
    } else {
        other++;
    }
}

System.out.println("Заглавных: " + upper);
System.out.println("Строчных: " + lower);
System.out.println("Цифр: " + digits);
System.out.println("Других символов: " + other);
System.out.println(firstDigit == -1 ? "Цифр нет" : "Индекс первой цифры: " + firstDigit);`,
    python: `text = "aBbaACbbAcaB"
count_a = 0
count_b = 0
first_index_a = -1
first_index_b = -1

for i in range(len(text)):
    letter = text[i]

    if letter in ("A", "a"):
        count_a += 1
        if first_index_a == -1:
            first_index_a = i
    elif letter in ("B", "b"):
        count_b += 1
        if first_index_b == -1:
            first_index_b = i

print("A/a:", count_a)
print("B/b:", count_b)

if count_a == 0 and count_b == 0:
    print("Подходящих букв нет")
elif count_a >= count_b:
    print("Победитель: A, первый индекс:", first_index_a)
else:
    print("Победитель: B, первый индекс:", first_index_b)

password = "@A1b#Z9x"
digits = 0
upper = 0
lower = 0
other = 0
first_digit = -1

for i in range(len(password)):
    symbol = password[i]

    if symbol.isdigit():
        digits += 1
        if first_digit == -1:
            first_digit = i
    elif symbol.isupper():
        upper += 1
    elif symbol.islower():
        lower += 1
    else:
        other += 1

print("Заглавных:", upper)
print("Строчных:", lower)
print("Цифр:", digits)
print("Других символов:", other)
print("Цифр нет" if first_digit == -1 else "Индекс первой цифры: " + str(first_digit))`
  },
  {
    id: 'string-changes',
    level: 'easy',
    topic: 'Строки',
    title: 'Изменения между соседними символами',
    condition: 'Для строки найдите количество изменений между соседними символами, первый и последний символ, который отличается от предыдущего, и их индексы.',
    data: {
      java: 'String s = "aaabbbccaa";',
      python: 's = "aaabbbccaa"'
    },
    java: `String s = "aaabbbccaa";
int changes = 0;
int firstChange = -1;
int lastChange = -1;
char firstLetter = 0;
char lastLetter = 0;

for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) != s.charAt(i)) {
        changes++;
        if (firstChange == -1) {
            firstChange = i;
            firstLetter = s.charAt(i);
        }
        lastChange = i;
        lastLetter = s.charAt(i);
    }
}

System.out.println("Количество изменений: " + changes);
if (firstChange == -1) {
    System.out.println("Изменений нет");
} else {
    System.out.println("Первый: " + firstLetter + " с индексом " + firstChange);
    System.out.println("Последний: " + lastLetter + " с индексом " + lastChange);
}`,
    python: `s = "aaabbbccaa"
changes = 0
first_change = -1
last_change = -1
first_letter = ""
last_letter = ""

for i in range(1, len(s)):
    if s[i - 1] != s[i]:
        changes += 1
        if first_change == -1:
            first_change = i
            first_letter = s[i]
        last_change = i
        last_letter = s[i]

print("Количество изменений:", changes)
if first_change == -1:
    print("Изменений нет")
else:
    print("Первый:", first_letter, "с индексом", first_change)
    print("Последний:", last_letter, "с индексом", last_change)`
  },
  {
    id: 'string-groups',
    level: 'easy',
    topic: 'Строки',
    title: 'Группы одинаковых символов',
    condition: 'Для строки посчитайте количество непрерывных групп одинаковых символов, найдите границы первой и последней группы, а также символ и длину последней группы.',
    data: {
      java: 'String s = "aaabbbccaa";',
      python: 's = "aaabbbccaa"'
    },
    java: `String s = "aaabbbccaa";
int groups = 1;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) != s.charAt(i)) {
        groups++;
    }
}

int firstEnd = 0;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) != s.charAt(i)) {
        firstEnd = i - 1;
        break;
    }
    firstEnd = i;
}

int lastStart = 0;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) != s.charAt(i)) {
        lastStart = i;
    }
}

System.out.println("Количество групп: " + groups);
System.out.println("Первая группа: " + s.charAt(0) + ", конец: " + firstEnd);
System.out.println("Последняя группа: " + s.charAt(lastStart)
        + ", начало: " + lastStart
        + ", длина: " + (s.length() - lastStart));`,
    python: `s = "aaabbbccaa"
groups = 1
for i in range(1, len(s)):
    if s[i - 1] != s[i]:
        groups += 1

first_end = 0
for i in range(1, len(s)):
    if s[i - 1] != s[i]:
        first_end = i - 1
        break
    first_end = i

last_start = 0
for i in range(1, len(s)):
    if s[i - 1] != s[i]:
        last_start = i

print("Количество групп:", groups)
print("Первая группа:", s[0], ", конец:", first_end)
print("Последняя группа:", s[last_start],
      ", начало:", last_start,
      ", длина:", len(s) - last_start)`
  },
  {
    id: 'allowed-codes',
    level: 'easy',
    topic: 'Set',
    title: 'Разрешённые статус-коды',
    condition: 'Посчитайте, сколько кодов из responseCodes входят в allowedCodes. Сначала решите двойным циклом, затем через Set — каждый ответ учитывается отдельно.',
    data: {
      java: 'int[] allowedCodes = {200, 201, 204};\nint[] responseCodes = {200, 404, 201, 500, 204, 404};',
      python: 'allowed_codes = [200, 201, 204]\nresponse_codes = [200, 404, 201, 500, 204, 404]'
    },
    java: `int[] allowedCodes = {200, 201, 204};
int[] responseCodes = {200, 404, 201, 500, 204, 404};
int count = 0;

for (int allowed : allowedCodes) {
    for (int response : responseCodes) {
        if (allowed == response) {
            count++;
        }
    }
}
System.out.println("Двойной цикл: " + count);

Set<Integer> allowed = new HashSet<>();
for (int code : allowedCodes) {
    allowed.add(code);
}

int fastCount = 0;
for (int code : responseCodes) {
    if (allowed.contains(code)) {
        fastCount++;
    }
}
System.out.println("Через Set: " + fastCount);`,
    python: `allowed_codes = [200, 201, 204]
response_codes = [200, 404, 201, 500, 204, 404]
count = 0

for allowed in allowed_codes:
    for response in response_codes:
        if allowed == response:
            count += 1
print("Двойной цикл:", count)

allowed = set(allowed_codes)
fast_count = 0
for code in response_codes:
    if code in allowed:
        fast_count += 1
print("Через set:", fast_count)`
  },
  {
    id: 'status-frequency',
    level: 'easy',
    topic: 'Map',
    title: 'Частота статус-кодов',
    condition: 'Посчитайте частоту каждого статус-кода через Map и выведите пары «код → количество».',
    data: {
      java: 'int[] statusCodes = {200, 200, 500, 404, 200, 500, 201, 404, 404};',
      python: 'status_codes = [200, 200, 500, 404, 200, 500, 201, 404, 404]'
    },
    java: `int[] statusCodes = {200, 200, 500, 404, 200, 500, 201, 404, 404};
Map<Integer, Integer> counters = new HashMap<>();

for (int statusCode : statusCodes) {
    counters.put(statusCode, counters.getOrDefault(statusCode, 0) + 1);
}

for (Map.Entry<Integer, Integer> entry : counters.entrySet()) {
    System.out.println(entry.getKey() + " → " + entry.getValue());
}`,
    python: `status_codes = [200, 200, 500, 404, 200, 500, 201, 404, 404]
counters = {}

for status_code in status_codes:
    counters[status_code] = counters.get(status_code, 0) + 1

for code, count in counters.items():
    print(code, "→", count)`
  },
  {
    id: 'reverse-array',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Развернуть массив на месте',
    condition: 'Разверните массив символов и массив чисел на месте, не создавая новый массив. Выведите оба результата.',
    data: {
      java: "char[] letters = {'h', 'e', 'l', 'l', 'o'};\nint[] nums = {10, 20, 30, 40, 50};",
      python: 'letters = ["h", "e", "l", "l", "o"]\nnums = [10, 20, 30, 40, 50]'
    },
    java: `char[] letters = {'h', 'e', 'l', 'l', 'o'};
int[] nums = {10, 20, 30, 40, 50};

int left = 0;
int right = letters.length - 1;
while (left < right) {
    char temp = letters[left];
    letters[left] = letters[right];
    letters[right] = temp;
    left++;
    right--;
}

left = 0;
right = nums.length - 1;
while (left < right) {
    int temp = nums[left];
    nums[left] = nums[right];
    nums[right] = temp;
    left++;
    right--;
}

System.out.println(letters);
System.out.println(Arrays.toString(nums));`,
    python: `letters = ["h", "e", "l", "l", "o"]
nums = [10, 20, 30, 40, 50]

left = 0
right = len(letters) - 1
while left < right:
    letters[left], letters[right] = letters[right], letters[left]
    left += 1
    right -= 1

left = 0
right = len(nums) - 1
while left < right:
    nums[left], nums[right] = nums[right], nums[left]
    left += 1
    right -= 1

print(letters)
print(nums)`
  },
  {
    id: 'division-concat',
    level: 'newbie',
    topic: 'Синтаксис',
    title: 'Деление и конкатенация',
    condition: 'Покажите разницу между целочисленным делением, делением с плавающей точкой и конкатенацией строк и чисел.',
    data: {
      java: 'int a = 7; int b = 2; String seven = "7";',
      python: 'a = 7\nb = 2\nseven = "7"'
    },
    java: `System.out.println("7 / 2 = " + (7 / 2));
System.out.println("7.0 / 2 = " + (7.0 / 2));
System.out.println("\\"7\\" + 2 = " + ("7" + 2));
System.out.println("\\"2\\" + 7 = " + ("2" + 7));
System.out.println("1 + 2 + \\"3\\" = " + (1 + 2 + "3"));
System.out.println("\\"1\\" + 2 + 3 = " + ("1" + 2 + 3));`,
    python: `print("7 // 2 =", 7 // 2)
print("7.0 / 2 =", 7.0 / 2)
print('"7" + 2 =', "7" + str(2))
print('"2" + 7 =', "2" + str(7))
print('1 + 2 + "3" =', str(1 + 2) + "3")
print('"1" + 2 + 3 =', "1" + str(2) + str(3))`
  },
  {
    id: 'slowest-error',
    level: 'easy',
    topic: 'Один проход',
    title: 'Самый медленный ошибочный запрос',
    condition: 'Среди запросов с кодом >= 400 найдите самый медленный. Выведите endpoint, код, время и индекс. Если ошибочных запросов нет, сообщите об этом.',
    data: {
      java: 'String[] endpoints = {"/login", "/users", "/orders", "/payment", "/profile", "/catalog"};\nint[] statusCodes = {500, 404, 200, 401, 503, 422};\nint[] responseTimes = {800, 2600, 9000, 1200, 1700, 2100};',
      python: 'endpoints = ["/login", "/users", "/orders", "/payment", "/profile", "/catalog"]\nstatus_codes = [500, 404, 200, 401, 503, 422]\nresponse_times = [800, 2600, 9000, 1200, 1700, 2100]'
    },
    java: `String[] endpoints = {"/login", "/users", "/orders", "/payment", "/profile", "/catalog"};
int[] statusCodes = {500, 404, 200, 401, 503, 422};
int[] responseTimes = {800, 2600, 9000, 1200, 1700, 2100};
int maxTime = -1;
int index = -1;

for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 400 && responseTimes[i] > maxTime) {
        maxTime = responseTimes[i];
        index = i;
    }
}

if (index != -1) {
    System.out.println("Самый медленный ошибочный запрос:");
    System.out.println(endpoints[index]);
    System.out.println("Код: " + statusCodes[index]);
    System.out.println("Время: " + maxTime + " мс");
    System.out.println("Индекс: " + index);
} else {
    System.out.println("Ошибочных запросов нет");
}`,
    python: `endpoints = ["/login", "/users", "/orders", "/payment", "/profile", "/catalog"]
status_codes = [500, 404, 200, 401, 503, 422]
response_times = [800, 2600, 9000, 1200, 1700, 2100]
max_time = -1
index = -1

for i in range(len(status_codes)):
    if status_codes[i] >= 400 and response_times[i] > max_time:
        max_time = response_times[i]
        index = i

if index != -1:
    print("Самый медленный ошибочный запрос:")
    print(endpoints[index])
    print("Код:", status_codes[index])
    print("Время:", max_time, "мс")
    print("Индекс:", index)
else:
    print("Ошибочных запросов нет")`
  },
  {
    id: 'fastest-success',
    level: 'easy',
    topic: 'Один проход',
    title: 'Самый быстрый успешный запрос',
    condition: 'Среди запросов с кодом 2xx найдите самый быстрый. Выведите endpoint, код, время и индекс. Если успешных запросов нет, сообщите об этом.',
    data: {
      java: 'String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};\nint[] statusCodes = {500, 204, 200, 404, 201, 503};\nint[] responseTimes = {150, 900, 1200, 80, 450, 60};',
      python: 'endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]\nstatus_codes = [500, 204, 200, 404, 201, 503]\nresponse_times = [150, 900, 1200, 80, 450, 60]'
    },
    java: `String[] endpoints = {"/auth", "/users", "/orders", "/payment", "/catalog", "/profile"};
int[] statusCodes = {500, 204, 200, 404, 201, 503};
int[] responseTimes = {150, 900, 1200, 80, 450, 60};
int minTime = Integer.MAX_VALUE;
int index = -1;

for (int i = 0; i < statusCodes.length; i++) {
    boolean success = statusCodes[i] >= 200 && statusCodes[i] < 300;
    if (success && responseTimes[i] < minTime) {
        minTime = responseTimes[i];
        index = i;
    }
}

if (index != -1) {
    System.out.println("Самый быстрый успешный запрос:");
    System.out.println(endpoints[index]);
    System.out.println("Код: " + statusCodes[index]);
    System.out.println("Время: " + minTime + " мс");
    System.out.println("Индекс: " + index);
} else {
    System.out.println("Успешных запросов нет");
}`,
    python: `endpoints = ["/auth", "/users", "/orders", "/payment", "/catalog", "/profile"]
status_codes = [500, 204, 200, 404, 201, 503]
response_times = [150, 900, 1200, 80, 450, 60]
min_time = float("inf")
index = -1

for i in range(len(status_codes)):
    success = 200 <= status_codes[i] < 300
    if success and response_times[i] < min_time:
        min_time = response_times[i]
        index = i

if index != -1:
    print("Самый быстрый успешный запрос:")
    print(endpoints[index])
    print("Код:", status_codes[index])
    print("Время:", min_time, "мс")
    print("Индекс:", index)
else:
    print("Успешных запросов нет")`
  },
  {
    id: 'max-growth',
    level: 'easy',
    topic: 'Один проход',
    title: 'Максимальный рост времени ответа',
    condition: 'Найдите максимальный рост времени между соседними запросами. Выведите величину роста, время до и после, а также оба индекса.',
    data: {
      java: 'int[] responseTimes = {1000, 3500, 3400, 5000, 300, 3000};',
      python: 'response_times = [1000, 3500, 3400, 5000, 300, 3000]'
    },
    java: `int[] responseTimes = {1000, 3500, 3400, 5000, 300, 3000};
int maxIncrease = 0;
int index = -1;

for (int i = 1; i < responseTimes.length; i++) {
    if (responseTimes[i] > responseTimes[i - 1]) {
        int increase = responseTimes[i] - responseTimes[i - 1];
        if (increase > maxIncrease) {
            maxIncrease = increase;
            index = i;
        }
    }
}

if (index != -1) {
    System.out.println("Самый большой рост: " + maxIncrease + " мс");
    System.out.println("Было: " + responseTimes[index - 1] + " мс");
    System.out.println("Стало: " + responseTimes[index] + " мс");
    System.out.println("Индекс до: " + (index - 1));
    System.out.println("Индекс после: " + index);
} else {
    System.out.println("Ростов времени ответа нет");
}`,
    python: `response_times = [1000, 3500, 3400, 5000, 300, 3000]
max_increase = 0
index = -1

for i in range(1, len(response_times)):
    if response_times[i] > response_times[i - 1]:
        increase = response_times[i] - response_times[i - 1]
        if increase > max_increase:
            max_increase = increase
            index = i

if index != -1:
    print("Самый большой рост:", max_increase, "мс")
    print("Было:", response_times[index - 1], "мс")
    print("Стало:", response_times[index], "мс")
    print("Индекс до:", index - 1)
    print("Индекс после:", index)
else:
    print("Ростов времени ответа нет")`
  },
  {
    id: 'recovery-after-error',
    level: 'easy',
    topic: 'Переходы',
    title: 'Восстановление после ошибки',
    condition: 'Найдите первое восстановление: предыдущий запрос с кодом >= 400, следующий — успешный 2xx. Выведите endpoint, коды до и после, время и оба индекса.',
    data: {
      java: 'String[] endpoints = {"/auth", "/auth", "/users", "/users", "/orders", "/orders", "/payment"};\nint[] statusCodes = {200, 500, 404, 200, 503, 201, 200};\nint[] responseTimes = {300, 1400, 500, 450, 2200, 700, 350};',
      python: 'endpoints = ["/auth", "/auth", "/users", "/users", "/orders", "/orders", "/payment"]\nstatus_codes = [200, 500, 404, 200, 503, 201, 200]\nresponse_times = [300, 1400, 500, 450, 2200, 700, 350]'
    },
    java: `String[] endpoints = {"/auth", "/auth", "/users", "/users", "/orders", "/orders", "/payment"};
int[] statusCodes = {200, 500, 404, 200, 503, 201, 200};
int[] responseTimes = {300, 1400, 500, 450, 2200, 700, 350};
int index = -1;

for (int i = 1; i < statusCodes.length; i++) {
    boolean previousError = statusCodes[i - 1] >= 400;
    boolean currentSuccess = statusCodes[i] >= 200 && statusCodes[i] < 300;
    if (previousError && currentSuccess) {
        index = i;
        break;
    }
}

if (index != -1) {
    System.out.println("Первое восстановление после ошибки:");
    System.out.println(endpoints[index]);
    System.out.println("Было: " + statusCodes[index - 1]);
    System.out.println("Стало: " + statusCodes[index]);
    System.out.println("Время успешного запроса: " + responseTimes[index] + " мс");
    System.out.println("Индекс ошибки: " + (index - 1));
    System.out.println("Индекс восстановления: " + index);
} else {
    System.out.println("Ответ ещё не восстановлен!");
}`,
    python: `endpoints = ["/auth", "/auth", "/users", "/users", "/orders", "/orders", "/payment"]
status_codes = [200, 500, 404, 200, 503, 201, 200]
response_times = [300, 1400, 500, 450, 2200, 700, 350]
index = -1

for i in range(1, len(status_codes)):
    previous_error = status_codes[i - 1] >= 400
    current_success = 200 <= status_codes[i] < 300
    if previous_error and current_success:
        index = i
        break

if index != -1:
    print("Первое восстановление после ошибки:")
    print(endpoints[index])
    print("Было:", status_codes[index - 1])
    print("Стало:", status_codes[index])
    print("Время успешного запроса:", response_times[index], "мс")
    print("Индекс ошибки:", index - 1)
    print("Индекс восстановления:", index)
else:
    print("Ответ ещё не восстановлен!")`
  },
  {
    id: 'error-streak',
    level: 'easy',
    topic: 'Серии',
    title: 'Самая длинная серия ошибок',
    condition: 'Найдите максимальное количество подряд идущих статус-кодов >= 400.',
    data: {
      java: 'int[] statusCodes = {200, 500, 404, 502, 200, 503, 500, 501, 404, 200};',
      python: 'status_codes = [200, 500, 404, 502, 200, 503, 500, 501, 404, 200]'
    },
    java: `int[] statusCodes = {200, 500, 404, 502, 200, 503, 500, 501, 404, 200};
int maxCount = 0;
int count = 0;

for (int statusCode : statusCodes) {
    if (statusCode >= 400) {
        count++;
        if (count > maxCount) {
            maxCount = count;
        }
    } else {
        count = 0;
    }
}

System.out.println("Самая длинная серия ошибок: " + maxCount);`,
    python: `status_codes = [200, 500, 404, 502, 200, 503, 500, 501, 404, 200]
max_count = 0
count = 0

for status_code in status_codes:
    if status_code >= 400:
        count += 1
        if count > max_count:
            max_count = count
    else:
        count = 0

print("Самая длинная серия ошибок:", max_count)`
  },
  {
    id: 'success-streak',
    level: 'easy',
    topic: 'Серии',
    title: 'Самая длинная серия успехов',
    condition: 'Найдите максимальное количество подряд идущих успешных статус-кодов 2xx.',
    data: {
      java: 'int[] statusCodes = {200, 200, 500, 503, 502, 200, 201, 200, 200, 200};',
      python: 'status_codes = [200, 200, 500, 503, 502, 200, 201, 200, 200, 200]'
    },
    java: `int[] statusCodes = {200, 200, 500, 503, 502, 200, 201, 200, 200, 200};
int maxCount = 0;
int count = 0;

for (int statusCode : statusCodes) {
    if (statusCode >= 200 && statusCode < 300) {
        count++;
        if (count > maxCount) {
            maxCount = count;
        }
    } else {
        count = 0;
    }
}

System.out.println("Самая длинная серия успешных ответов: " + maxCount);`,
    python: `status_codes = [200, 200, 500, 503, 502, 200, 201, 200, 200, 200]
max_count = 0
count = 0

for status_code in status_codes:
    if 200 <= status_code < 300:
        count += 1
        if count > max_count:
            max_count = count
    else:
        count = 0

print("Самая длинная серия успешных ответов:", max_count)`
  },
  {
    id: 'frequent-char',
    level: 'easy',
    topic: 'Map',
    title: 'Самый частый символ',
    condition: 'Найдите самый частый символ. При равенстве частот выберите тот, который встретился раньше. Выведите символ, количество и первый индекс.',
    data: {
      java: 'String s = "zzzyyyxx";',
      python: 's = "zzzyyyxx"'
    },
    java: `String s = "zzzyyyxx";
Map<Character, Integer> counts = new HashMap<>();
Map<Character, Integer> firstIndexes = new HashMap<>();

for (int i = 0; i < s.length(); i++) {
    char letter = s.charAt(i);
    if (!counts.containsKey(letter)) {
        counts.put(letter, 1);
        firstIndexes.put(letter, i);
    } else {
        counts.put(letter, counts.get(letter) + 1);
    }
}

char bestLetter = 0;
int bestCount = -1;
int bestIndex = Integer.MAX_VALUE;

for (Map.Entry<Character, Integer> entry : counts.entrySet()) {
    int index = firstIndexes.get(entry.getKey());
    if (entry.getValue() > bestCount
            || (entry.getValue() == bestCount && index < bestIndex)) {
        bestLetter = entry.getKey();
        bestCount = entry.getValue();
        bestIndex = index;
    }
}

System.out.println("Самый частый символ: " + bestLetter);
System.out.println("Количество: " + bestCount);
System.out.println("Первый индекс: " + bestIndex);`,
    python: `s = "zzzyyyxx"
counts = {}
first_indexes = {}

for i in range(len(s)):
    letter = s[i]
    if letter not in counts:
        counts[letter] = 1
        first_indexes[letter] = i
    else:
        counts[letter] += 1

best_letter = ""
best_count = -1
best_index = len(s)

for letter, count in counts.items():
    index = first_indexes[letter]
    if count > best_count or (count == best_count and index < best_index):
        best_letter = letter
        best_count = count
        best_index = index

print("Самый частый символ:", best_letter)
print("Количество:", best_count)
print("Первый индекс:", best_index)`
  },
  {
    id: 'first-unique-char',
    level: 'easy',
    topic: 'Map',
    title: 'Первый уникальный символ',
    condition: 'Найдите индекс первого символа, который встречается в строке ровно один раз. Если уникальных символов нет, выведите -1.',
    data: {
      java: 'String s = "aabbcddee";',
      python: 's = "aabbcddee"'
    },
    java: `String s = "aabbcddee";
Map<Character, Integer> counts = new HashMap<>();

for (int i = 0; i < s.length(); i++) {
    char letter = s.charAt(i);
    counts.put(letter, counts.getOrDefault(letter, 0) + 1);
}

int index = -1;
char unique = 0;

for (int i = 0; i < s.length(); i++) {
    char letter = s.charAt(i);
    if (counts.get(letter) == 1) {
        index = i;
        unique = letter;
        break;
    }
}

if (index != -1) {
    System.out.println("Первый уникальный символ: " + unique);
    System.out.println("Индекс: " + index);
} else {
    System.out.println("Уникальных символов нет");
}`,
    python: `s = "aabbcddee"
counts = {}

for letter in s:
    counts[letter] = counts.get(letter, 0) + 1

index = -1
unique = ""

for i in range(len(s)):
    if counts[s[i]] == 1:
        index = i
        unique = s[i]
        break

if index != -1:
    print("Первый уникальный символ:", unique)
    print("Индекс:", index)
else:
    print("Уникальных символов нет")`
  },
  {
    id: 'first-duplicate',
    level: 'easy',
    topic: 'Set',
    title: 'Первый повторный элемент',
    condition: 'Найдите первое число и первый символ, которые встретились повторно при движении слева направо. Выведите значение и индекс повторного появления. Дополнительно проверьте, есть ли в массиве дубликаты.',
    data: {
      java: 'int[] nums = {7, 8, 9, 9};\nString s = "abcaefbd";',
      python: 'nums = [7, 8, 9, 9]\ns = "abcaefbd"'
    },
    java: `int[] nums = {7, 8, 9, 9};
Set<Integer> seenNumbers = new HashSet<>();

for (int i = 0; i < nums.length; i++) {
    if (!seenNumbers.add(nums[i])) {
        System.out.println("Число: " + nums[i]);
        System.out.println("Индекс повторного появления: " + i);
        break;
    }
}

String s = "abcaefbd";
Set<Character> seenChars = new HashSet<>();

for (int i = 0; i < s.length(); i++) {
    if (!seenChars.add(s.charAt(i))) {
        System.out.println("Символ: " + s.charAt(i));
        System.out.println("Индекс повторного появления: " + i);
        break;
    }
}

boolean hasDuplicate = false;
Set<Integer> unique = new HashSet<>();
for (int number : nums) {
    if (!unique.add(number)) {
        hasDuplicate = true;
        break;
    }
}
System.out.println("Есть дубликаты: " + hasDuplicate);`,
    python: `nums = [7, 8, 9, 9]
seen_numbers = set()

for i in range(len(nums)):
    if nums[i] in seen_numbers:
        print("Число:", nums[i])
        print("Индекс повторного появления:", i)
        break
    seen_numbers.add(nums[i])

s = "abcaefbd"
seen_chars = set()

for i in range(len(s)):
    if s[i] in seen_chars:
        print("Символ:", s[i])
        print("Индекс повторного появления:", i)
        break
    seen_chars.add(s[i])

has_duplicate = len(set(nums)) != len(nums)
print("Есть дубликаты:", has_duplicate)`
  },
  {
    id: 'duplicates-nearby-count',
    level: 'easy',
    topic: 'Map',
    title: 'Дубликаты рядом и количество повторов',
    condition: 'Проверьте, есть ли два одинаковых числа на расстоянии не больше k. Затем посчитайте, сколько элементов являются повторными появлениями — первое появление не считается.',
    data: {
      java: 'int[] nums = {1, 2, 3, 1};\nint k = 3;\nint[] values = {-1, -1, 0, -1};',
      python: 'nums = [1, 2, 3, 1]\nk = 3\nvalues = [-1, -1, 0, -1]'
    },
    java: `int[] nums = {1, 2, 3, 1};
int k = 3;
boolean nearby = false;
Map<Integer, Integer> lastIndexes = new HashMap<>();

for (int i = 0; i < nums.length; i++) {
    if (lastIndexes.containsKey(nums[i])
            && i - lastIndexes.get(nums[i]) <= k) {
        nearby = true;
        break;
    }
    lastIndexes.put(nums[i], i);
}
System.out.println("Есть близкий дубликат: " + nearby);

int[] values = {-1, -1, 0, -1};
Set<Integer> seen = new HashSet<>();
int repeats = 0;
for (int value : values) {
    if (!seen.add(value)) {
        repeats++;
    }
}
System.out.println("Количество повторных появлений: " + repeats);`,
    python: `nums = [1, 2, 3, 1]
k = 3
nearby = False
last_indexes = {}

for i in range(len(nums)):
    if nums[i] in last_indexes and i - last_indexes[nums[i]] <= k:
        nearby = True
        break
    last_indexes[nums[i]] = i
print("Есть близкий дубликат:", nearby)

values = [-1, -1, 0, -1]
seen = set()
repeats = 0
for value in values:
    if value in seen:
        repeats += 1
    else:
        seen.add(value)
print("Количество повторных появлений:", repeats)`
  },
  {
    id: 'intersection-common',
    level: 'easy',
    topic: 'Set',
    title: 'Пересечение и общие элементы',
    condition: 'Найдите общие элементы двух массивов без повторов. Затем посчитайте количество общих элементов двух отсортированных массивов двумя указателями, учитывая каждую совпавшую пару.',
    data: {
      java: 'int[] nums1 = {-1, 0, 2, 2};\nint[] nums2 = {2, -1, -1, 5};\nint[] a = {1, 3, 5, 7, 9};\nint[] b = {2, 3, 5, 8, 9, 10};',
      python: 'nums1 = [-1, 0, 2, 2]\nnums2 = [2, -1, -1, 5]\na = [1, 3, 5, 7, 9]\nb = [2, 3, 5, 8, 9, 10]'
    },
    java: `int[] nums1 = {-1, 0, 2, 2};
int[] nums2 = {2, -1, -1, 5};
Set<Integer> first = new HashSet<>();
for (int value : nums1) {
    first.add(value);
}
Set<Integer> common = new TreeSet<>();
for (int value : nums2) {
    if (first.contains(value)) {
        common.add(value);
    }
}
System.out.println("Общие элементы: " + common);

int[] a = {1, 3, 5, 7, 9};
int[] b = {2, 3, 5, 8, 9, 10};
int left = 0;
int right = 0;
int count = 0;

while (left < a.length && right < b.length) {
    if (a[left] < b[right]) {
        left++;
    } else if (a[left] > b[right]) {
        right++;
    } else {
        count++;
        left++;
        right++;
    }
}
System.out.println("Количество общих элементов: " + count);`,
    python: `nums1 = [-1, 0, 2, 2]
nums2 = [2, -1, -1, 5]
common = sorted(set(nums1) & set(nums2))
print("Общие элементы:", common)

a = [1, 3, 5, 7, 9]
b = [2, 3, 5, 8, 9, 10]
left = 0
right = 0
count = 0

while left < len(a) and right < len(b):
    if a[left] < b[right]:
        left += 1
    elif a[left] > b[right]:
        right += 1
    else:
        count += 1
        left += 1
        right += 1
print("Количество общих элементов:", count)`
  },
  {
    id: 'jewels-stones',
    level: 'easy',
    topic: 'Set',
    title: 'Jewels and Stones',
    condition: 'Посчитайте, сколько символов из stones входят в jewels. Каждый камень учитывается отдельно.',
    data: {
      java: 'String jewels = "aA";\nString stones = "aAAbbbb";',
      python: 'jewels = "aA"\nstones = "aAAbbbb"'
    },
    java: `String jewels = "aA";
String stones = "aAAbbbb";
Set<Character> precious = new HashSet<>();

for (int i = 0; i < jewels.length(); i++) {
    precious.add(jewels.charAt(i));
}

int count = 0;
for (int i = 0; i < stones.length(); i++) {
    if (precious.contains(stones.charAt(i))) {
        count++;
    }
}

System.out.println("Количество драгоценных камней: " + count);`,
    python: `jewels = "aA"
stones = "aAAbbbb"
precious = set(jewels)

count = 0
for stone in stones:
    if stone in precious:
        count += 1

print("Количество драгоценных камней:", count)`
  },
  {
    id: 'palindrome-basic',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Проверка палиндрома',
    condition: 'Проверьте двумя указателями, читается ли строка одинаково слева направо и справа налево. Выведите результат для abca и level.',
    data: {
      java: 'String[] values = {"abca", "level"};',
      python: 'values = ["abca", "level"]'
    },
    java: `String[] values = {"abca", "level"};

for (String s : values) {
    int left = 0;
    int right = s.length() - 1;
    boolean palindrome = true;

    while (left < right) {
        if (s.charAt(left) != s.charAt(right)) {
            palindrome = false;
            break;
        }
        left++;
        right--;
    }

    System.out.println(s + " → " + palindrome);
}`,
    python: `values = ["abca", "level"]

for s in values:
    left = 0
    right = len(s) - 1
    palindrome = True

    while left < right:
        if s[left] != s[right]:
            palindrome = False
            break
        left += 1
        right -= 1

    print(s, "→", palindrome)`
  },
  {
    id: 'two-sum-brute',
    level: 'easy',
    topic: 'Перебор',
    title: 'Пары с заданной суммой',
    condition: 'Найдите индексы двух разных элементов, сумма которых равна target. Затем посчитайте количество пар с суммой 0 в массиве из четырёх нулей.',
    data: {
      java: 'int[] nums = {9, 2, 11, 7};\nint target = 9;\nint[] zeros = {0, 0, 0, 0};\nint zeroTarget = 0;',
      python: 'nums = [9, 2, 11, 7]\ntarget = 9\nzeros = [0, 0, 0, 0]\nzero_target = 0'
    },
    java: `int[] nums = {9, 2, 11, 7};
int target = 9;
int first = -1;
int second = -1;

for (int i = 0; i < nums.length && first == -1; i++) {
    for (int j = i + 1; j < nums.length; j++) {
        if (nums[i] + nums[j] == target) {
            first = i;
            second = j;
            break;
        }
    }
}
System.out.println("Индекс 1: " + first);
System.out.println("Индекс 2: " + second);

int[] zeros = {0, 0, 0, 0};
int zeroTarget = 0;
int count = 0;
for (int i = 0; i < zeros.length; i++) {
    for (int j = i + 1; j < zeros.length; j++) {
        if (zeros[i] + zeros[j] == zeroTarget) {
            count++;
        }
    }
}
System.out.println("Количество пар: " + count);`,
    python: `nums = [9, 2, 11, 7]
target = 9
first = -1
second = -1

for i in range(len(nums)):
    if first != -1:
        break
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == target:
            first = i
            second = j
            break
print("Индекс 1:", first)
print("Индекс 2:", second)

zeros = [0, 0, 0, 0]
zero_target = 0
count = 0
for i in range(len(zeros)):
    for j in range(i + 1, len(zeros)):
        if zeros[i] + zeros[j] == zero_target:
            count += 1
print("Количество пар:", count)`
  },
  {
    id: 'pair-max-good',
    level: 'easy',
    topic: 'Перебор',
    title: 'Максимальная пара и хорошие пары',
    condition: 'Найдите пару с максимальной суммой и выведите индексы и сумму. Затем посчитайте количество хороших пар, где nums[i] == nums[j] и i < j.',
    data: {
      java: 'int[] nums = {5, 5, 1};\nint[] good = {2, 2, 3, 3, 2};',
      python: 'nums = [5, 5, 1]\ngood = [2, 2, 3, 3, 2]'
    },
    java: `int[] nums = {5, 5, 1};
int maxSum = nums[0] + nums[1];
int first = 0;
int second = 1;

for (int i = 0; i < nums.length; i++) {
    for (int j = i + 1; j < nums.length; j++) {
        if (nums[i] + nums[j] > maxSum) {
            first = i;
            second = j;
            maxSum = nums[i] + nums[j];
        }
    }
}
System.out.println("Индекс 1: " + first);
System.out.println("Индекс 2: " + second);
System.out.println("Максимальная сумма: " + maxSum);

int[] good = {2, 2, 3, 3, 2};
int count = 0;
for (int i = 0; i < good.length; i++) {
    for (int j = i + 1; j < good.length; j++) {
        if (good[i] == good[j]) {
            count++;
        }
    }
}
System.out.println("Количество хороших пар: " + count);`,
    python: `nums = [5, 5, 1]
max_sum = nums[0] + nums[1]
first = 0
second = 1

for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] > max_sum:
            first = i
            second = j
            max_sum = nums[i] + nums[j]
print("Индекс 1:", first)
print("Индекс 2:", second)
print("Максимальная сумма:", max_sum)

good = [2, 2, 3, 3, 2]
count = 0
for i in range(len(good)):
    for j in range(i + 1, len(good)):
        if good[i] == good[j]:
            count += 1
print("Количество хороших пар:", count)`
  },
  {
    id: 'pair-two-pointers',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Пара с target двумя указателями',
    condition: 'В отсортированном массиве найдите два разных элемента, сумма которых равна target. Используйте два указателя и выведите флаг результата.',
    data: {
      java: 'int[] nums = {-8, -4, 0, 3, 7};\nint target = -5;',
      python: 'nums = [-8, -4, 0, 3, 7]\ntarget = -5'
    },
    java: `int[] nums = {-8, -4, 0, 3, 7};
int target = -5;
int left = 0;
int right = nums.length - 1;
boolean found = false;

while (left < right) {
    int sum = nums[left] + nums[right];
    if (sum == target) {
        found = true;
        break;
    } else if (sum < target) {
        left++;
    } else {
        right--;
    }
}

System.out.println("Пара найдена: " + found);`,
    python: `nums = [-8, -4, 0, 3, 7]
target = -5
left = 0
right = len(nums) - 1
found = False

while left < right:
    total = nums[left] + nums[right]
    if total == target:
        found = True
        break
    elif total < target:
        left += 1
    else:
        right -= 1

print("Пара найдена:", found)`
  },
  {
    id: 'pair-difference',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Пара с заданной разностью',
    condition: 'В отсортированном массиве найдите два элемента, разность которых равна target. Используйте два указателя, начиная с индексов 0 и 1.',
    data: {
      java: 'int[] nums = {1, 10, 11};\nint target = 1;',
      python: 'nums = [1, 10, 11]\ntarget = 1'
    },
    java: `int[] nums = {1, 10, 11};
int target = 1;
int left = 0;
int right = 1;
boolean found = false;

while (right < nums.length) {
    int diff = nums[right] - nums[left];

    if (diff < target) {
        right++;
    } else if (diff > target) {
        left++;
    } else {
        found = true;
        break;
    }

    if (left == right) {
        right++;
    }
}

System.out.println("Пара найдена: " + found);`,
    python: `nums = [1, 10, 11]
target = 1
left = 0
right = 1
found = False

while right < len(nums):
    diff = nums[right] - nums[left]

    if diff < target:
        right += 1
    elif diff > target:
        left += 1
    else:
        found = True
        break

    if left == right:
        right += 1

print("Пара найдена:", found)`
  },
  {
    id: 'min-common-value',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Минимальное общее значение',
    condition: 'Найдите минимальное общее значение двух отсортированных массивов двумя указателями. Если общего значения нет, выведите -1.',
    data: {
      java: 'int[] nums1 = {1, 3, 5, 7};\nint[] nums2 = {2, 4, 5, 7, 9};',
      python: 'nums1 = [1, 3, 5, 7]\nnums2 = [2, 4, 5, 7, 9]'
    },
    java: `int[] nums1 = {1, 3, 5, 7};
int[] nums2 = {2, 4, 5, 7, 9};
int left1 = 0;
int left2 = 0;
int minCommon = -1;

while (left1 < nums1.length && left2 < nums2.length) {
    if (nums1[left1] < nums2[left2]) {
        left1++;
    } else if (nums1[left1] > nums2[left2]) {
        left2++;
    } else {
        minCommon = nums1[left1];
        break;
    }
}

System.out.println("Минимальное общее число: " + minCommon);`,
    python: `nums1 = [1, 3, 5, 7]
nums2 = [2, 4, 5, 7, 9]
left1 = 0
left2 = 0
min_common = -1

while left1 < len(nums1) and left2 < len(nums2):
    if nums1[left1] < nums2[left2]:
        left1 += 1
    elif nums1[left1] > nums2[left2]:
        left2 += 1
    else:
        min_common = nums1[left1]
        break

print("Минимальное общее число:", min_common)`
  },
  {
    id: 'merge-sorted',
    level: 'easy',
    topic: 'Два указателя',
    title: 'Слияние отсортированных массивов',
    condition: 'Слейте два отсортированных массива в один отсортированный список, не используя сортировку.',
    data: {
      java: 'int[] nums1 = {1, 3, 5, 7};\nint[] nums2 = {2, 4, 6, 8, 10};',
      python: 'nums1 = [1, 3, 5, 7]\nnums2 = [2, 4, 6, 8, 10]'
    },
    java: `int[] nums1 = {1, 3, 5, 7};
int[] nums2 = {2, 4, 6, 8, 10};
int left1 = 0;
int left2 = 0;
List<Integer> merged = new ArrayList<>();

while (left1 < nums1.length && left2 < nums2.length) {
    if (nums1[left1] <= nums2[left2]) {
        merged.add(nums1[left1]);
        left1++;
    } else {
        merged.add(nums2[left2]);
        left2++;
    }
}

while (left1 < nums1.length) {
    merged.add(nums1[left1]);
    left1++;
}

while (left2 < nums2.length) {
    merged.add(nums2[left2]);
    left2++;
}

System.out.println(merged);`,
    python: `nums1 = [1, 3, 5, 7]
nums2 = [2, 4, 6, 8, 10]
left1 = 0
left2 = 0
merged = []

while left1 < len(nums1) and left2 < len(nums2):
    if nums1[left1] <= nums2[left2]:
        merged.append(nums1[left1])
        left1 += 1
    else:
        merged.append(nums2[left2])
        left2 += 1

while left1 < len(nums1):
    merged.append(nums1[left1])
    left1 += 1

while left2 < len(nums2):
    merged.append(nums2[left2])
    left2 += 1

print(merged)`
  },
  {
    id: 'longest-char-streak',
    level: 'easy',
    topic: 'Серии',
    title: 'Самая длинная серия символов',
    condition: 'Найдите самую длинную непрерывную серию одинаковых символов. Выведите символ, длину и начальный индекс.',
    data: {
      java: 'String s = "aabbbccddddaa";',
      python: 's = "aabbbccddddaa"'
    },
    java: `String s = "aabbbccddddaa";
int startIndex = 0;
char currentLetter = s.charAt(0);
int count = 1;

int maxCount = 1;
int bestStartIndex = 0;
char bestLetter = s.charAt(0);

for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i - 1) == s.charAt(i)) {
        count++;
    } else {
        if (count > maxCount) {
            maxCount = count;
            bestStartIndex = startIndex;
            bestLetter = currentLetter;
        }
        count = 1;
        startIndex = i;
        currentLetter = s.charAt(i);
    }
}

if (count > maxCount) {
    maxCount = count;
    bestStartIndex = startIndex;
    bestLetter = currentLetter;
}

System.out.println("Символ: " + bestLetter);
System.out.println("Длина серии: " + maxCount);
System.out.println("Начальный индекс: " + bestStartIndex);`,
    python: `s = "aabbbccddddaa"
start_index = 0
current_letter = s[0]
count = 1

max_count = 1
best_start_index = 0
best_letter = s[0]

for i in range(1, len(s)):
    if s[i - 1] == s[i]:
        count += 1
    else:
        if count > max_count:
            max_count = count
            best_start_index = start_index
            best_letter = current_letter
        count = 1
        start_index = i
        current_letter = s[i]

if count > max_count:
    max_count = count
    best_start_index = start_index
    best_letter = current_letter

print("Символ:", best_letter)
print("Длина серии:", max_count)
print("Начальный индекс:", best_start_index)`
  },
  {
    id: 'anagram',
    level: 'easy',
    topic: 'Map',
    title: 'Валидная анаграмма',
    condition: 'Проверьте, являются ли две строки анаграммами: одинаковые буквы в одинаковом количестве, порядок не важен.',
    data: {
      java: 'String s = "anagram";\nString t = "nagaram";',
      python: 's = "anagram"\nt = "nagaram"'
    },
    java: `String s = "anagram";
String t = "nagaram";
boolean anagram = s.length() == t.length();

if (anagram) {
    Map<Character, Integer> counts = new HashMap<>();
    for (int i = 0; i < s.length(); i++) {
        char letter = s.charAt(i);
        counts.put(letter, counts.getOrDefault(letter, 0) + 1);
    }

    for (int i = 0; i < t.length(); i++) {
        char letter = t.charAt(i);
        if (!counts.containsKey(letter) || counts.get(letter) == 0) {
            anagram = false;
            break;
        }
        counts.put(letter, counts.get(letter) - 1);
    }
}

System.out.println("Анаграмма: " + anagram);`,
    python: `s = "anagram"
t = "nagaram"
anagram = len(s) == len(t)

if anagram:
    counts = {}
    for letter in s:
        counts[letter] = counts.get(letter, 0) + 1

    for letter in t:
        if counts.get(letter, 0) == 0:
            anagram = False
            break
        counts[letter] -= 1

print("Анаграмма:", anagram)`
  },
  {
    id: 'ransom-note',
    level: 'easy',
    topic: 'Map',
    title: 'Ransom Note',
    condition: 'Можно ли собрать ransomNote из букв magazine, используя каждую букву не более одного раза?',
    data: {
      java: 'String ransomNote = "aa";\nString magazine = "aab";',
      python: 'ransom_note = "aa"\nmagazine = "aab"'
    },
    java: `String ransomNote = "aa";
String magazine = "aab";
Map<Character, Integer> available = new HashMap<>();

for (int i = 0; i < magazine.length(); i++) {
    char letter = magazine.charAt(i);
    available.put(letter, available.getOrDefault(letter, 0) + 1);
}

boolean construct = true;
for (int i = 0; i < ransomNote.length(); i++) {
    char letter = ransomNote.charAt(i);
    int count = available.getOrDefault(letter, 0);
    if (count == 0) {
        construct = false;
        break;
    }
    available.put(letter, count - 1);
}

System.out.println(construct);`,
    python: `ransom_note = "aa"
magazine = "aab"
available = {}

for letter in magazine:
    available[letter] = available.get(letter, 0) + 1

construct = True
for letter in ransom_note:
    count = available.get(letter, 0)
    if count == 0:
        construct = False
        break
    available[letter] = count - 1

print(construct)`
  },
  {
    id: 'frequent-status',
    level: 'easy',
    topic: 'Map',
    title: 'Самый частый статус-код',
    condition: 'Найдите самый частый статус-код. При равенстве частот выберите меньший код. Выведите код и количество.',
    data: {
      java: 'int[] statusCodes = {200, 200, 500, 404, 200, 500, 201, 404, 404};',
      python: 'status_codes = [200, 200, 500, 404, 200, 500, 201, 404, 404]'
    },
    java: `int[] statusCodes = {200, 200, 500, 404, 200, 500, 201, 404, 404};
Map<Integer, Integer> counters = new HashMap<>();

for (int statusCode : statusCodes) {
    counters.put(statusCode, counters.getOrDefault(statusCode, 0) + 1);
}

int bestCode = -1;
int bestCount = -1;

for (Map.Entry<Integer, Integer> entry : counters.entrySet()) {
    int code = entry.getKey();
    int count = entry.getValue();

    if (count > bestCount || (count == bestCount && code < bestCode)) {
        bestCode = code;
        bestCount = count;
    }
}

System.out.println("Самый частый статус-код: " + bestCode);
System.out.println("Количество: " + bestCount);`,
    python: `status_codes = [200, 200, 500, 404, 200, 500, 201, 404, 404]
counters = {}

for status_code in status_codes:
    counters[status_code] = counters.get(status_code, 0) + 1

best_code = -1
best_count = -1

for code, count in counters.items():
    if count > best_count or (count == best_count and code < best_code):
        best_code = code
        best_count = count

print("Самый частый статус-код:", best_code)
print("Количество:", best_count)`
  },
  {
    id: 'palindrome-delete',
    level: 'medium',
    topic: 'Два указателя',
    title: 'Палиндром после удаления символа',
    condition: 'Проверьте, можно ли сделать строку палиндромом, удалив не более одного символа. Если да, выведите получившуюся строку и индекс удалённого символа; иначе сообщите, что нельзя.',
    data: {
      java: 'String[] values = {"abca", "abcxba", "abc"};',
      python: 'values = ["abca", "abcxba", "abc"]'
    },
    java: `String[] values = {"abca", "abcxba", "abc"};

for (String s : values) {
    boolean possible = false;
    String result = s;
    int removed = -1;

    for (int skip = -1; skip < s.length(); skip++) {
        StringBuilder candidate = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            if (i != skip) {
                candidate.append(s.charAt(i));
            }
        }

        String value = candidate.toString();
        int left = 0;
        int right = value.length() - 1;
        boolean palindrome = true;

        while (left < right) {
            if (value.charAt(left) != value.charAt(right)) {
                palindrome = false;
                break;
            }
            left++;
            right--;
        }

        if (palindrome) {
            possible = true;
            result = value;
            removed = skip;
            break;
        }
    }

    if (possible) {
        String removedText = removed == -1
                ? "ничего не удаляли"
                : "удалили индекс " + removed + " (" + s.charAt(removed) + ")";
        System.out.println(s + " → " + result + ", " + removedText);
    } else {
        System.out.println(s + " → нельзя сделать палиндромом одним удалением");
    }
}`,
    python: `values = ["abca", "abcxba", "abc"]

for s in values:
    possible = False
    result = s
    removed = -1

    for skip in range(-1, len(s)):
        candidate = "".join(
            char for i, char in enumerate(s) if i != skip
        )
        left = 0
        right = len(candidate) - 1
        palindrome = True

        while left < right:
            if candidate[left] != candidate[right]:
                palindrome = False
                break
            left += 1
            right -= 1

        if palindrome:
            possible = True
            result = candidate
            removed = skip
            break

    if possible:
        if removed == -1:
            removed_text = "ничего не удаляли"
        else:
            removed_text = "удалили индекс " + str(removed) + " (" + s[removed] + ")"
        print(s, "→", result + ",", removed_text)
    else:
        print(s, "→ нельзя сделать палиндромом одним удалением")`
  },
  {
    id: 'isomorphic',
    level: 'medium',
    topic: 'Map',
    title: 'Изоморфные строки',
    condition: 'Проверьте, изоморфны ли строки: каждой букве s должна соответствовать ровно одна буква t, и наоборот. Выведите результат для пар badc/baba, ab/aa и egg/add.',
    data: {
      java: 'String[][] pairs = {{"badc", "baba"}, {"ab", "aa"}, {"egg", "add"}};',
      python: 'pairs = [("badc", "baba"), ("ab", "aa"), ("egg", "add")]'
    },
    java: `String[][] pairs = {{"badc", "baba"}, {"ab", "aa"}, {"egg", "add"}};

for (String[] pair : pairs) {
    String s = pair[0];
    String t = pair[1];
    boolean isomorphic = s.length() == t.length();
    Map<Character, Character> mapping = new HashMap<>();
    Set<Character> used = new HashSet<>();

    if (isomorphic) {
        for (int i = 0; i < s.length(); i++) {
            char from = s.charAt(i);
            char to = t.charAt(i);

            if (mapping.containsKey(from)) {
                if (mapping.get(from) != to) {
                    isomorphic = false;
                    break;
                }
            } else {
                if (used.contains(to)) {
                    isomorphic = false;
                    break;
                }
                mapping.put(from, to);
                used.add(to);
            }
        }
    }

    System.out.println(s + " / " + t + " → " + isomorphic);
}`,
    python: `pairs = [("badc", "baba"), ("ab", "aa"), ("egg", "add")]

for s, t in pairs:
    isomorphic = len(s) == len(t)
    mapping = {}
    used = set()

    if isomorphic:
        for i in range(len(s)):
            source = s[i]
            target = t[i]

            if source in mapping:
                if mapping[source] != target:
                    isomorphic = False
                    break
            else:
                if target in used:
                    isomorphic = False
                    break
                mapping[source] = target
                used.add(target)

    print(s, "/", t, "→", isomorphic)`
  },
  {
    id: 'single-number',
    level: 'medium',
    topic: 'Map',
    title: 'Single Number',
    condition: 'Найдите число, которое встречается ровно один раз, если все остальные встречаются дважды. Покажите решение через Map и через XOR.',
    data: {
      java: 'int[] nums = {-1, 4, 4, -1, 9};',
      python: 'nums = [-1, 4, 4, -1, 9]'
    },
    java: `int[] nums = {-1, 4, 4, -1, 9};

Map<Integer, Integer> counts = new HashMap<>();
for (int number : nums) {
    counts.put(number, counts.getOrDefault(number, 0) + 1);
}

int single = 0;
for (Map.Entry<Integer, Integer> entry : counts.entrySet()) {
    if (entry.getValue() == 1) {
        single = entry.getKey();
        break;
    }
}
System.out.println("Через Map: " + single);

int xor = 0;
for (int number : nums) {
    xor ^= number;
}
System.out.println("Через XOR: " + xor);`,
    python: `nums = [-1, 4, 4, -1, 9]

counts = {}
for number in nums:
    counts[number] = counts.get(number, 0) + 1

single = 0
for number, count in counts.items():
    if count == 1:
        single = number
        break
print("Через dict:", single)

xor = 0
for number in nums:
    xor ^= number
print("Через XOR:", xor)`
  },
  {
    id: 'majority-element',
    level: 'medium',
    topic: 'Map',
    title: 'Majority Element',
    condition: 'Найдите число, которое встречается больше половины длины массива. Покажите решение через Map и алгоритм голосования Бойера-Мура.',
    data: {
      java: 'int[] nums = {5, 5, 5, 2, 2};',
      python: 'nums = [5, 5, 5, 2, 2]'
    },
    java: `int[] nums = {5, 5, 5, 2, 2};

Map<Integer, Integer> counts = new HashMap<>();
for (int number : nums) {
    counts.put(number, counts.getOrDefault(number, 0) + 1);
}

int majority = -1;
for (Map.Entry<Integer, Integer> entry : counts.entrySet()) {
    if (entry.getValue() > nums.length / 2) {
        majority = entry.getKey();
        break;
    }
}
System.out.println("Через Map: " + majority);

int candidate = 0;
int balance = 0;
for (int number : nums) {
    if (balance == 0) {
        candidate = number;
    }
    balance += number == candidate ? 1 : -1;
}
System.out.println("Бойер-Мур: " + candidate);`,
    python: `nums = [5, 5, 5, 2, 2]

counts = {}
for number in nums:
    counts[number] = counts.get(number, 0) + 1

majority = -1
for number, count in counts.items():
    if count > len(nums) // 2:
        majority = number
        break
print("Через dict:", majority)

candidate = 0
balance = 0
for number in nums:
    if balance == 0:
        candidate = number
    balance += 1 if number == candidate else -1
print("Бойер-Мур:", candidate)`
  },
  {
    id: 'error-streak-bounds',
    level: 'medium',
    topic: 'Серии',
    title: 'Серия ошибок с границами',
    condition: 'Найдите самую длинную серию ошибок (код >= 400), её длину, начальный и конечный индексы. Решите за один проход.',
    data: {
      java: 'int[] statusCodes = {200, 500, 404, 502, 200, 503, 500, 501, 404, 200};',
      python: 'status_codes = [200, 500, 404, 502, 200, 503, 500, 501, 404, 200]'
    },
    java: `int[] statusCodes = {200, 500, 404, 502, 200, 503, 500, 501, 404, 200};
int maxCount = 0;
int count = 0;
int bestEnd = -1;

for (int i = 0; i < statusCodes.length; i++) {
    if (statusCodes[i] >= 400) {
        count++;
        if (count > maxCount) {
            maxCount = count;
            bestEnd = i;
        }
    } else {
        count = 0;
    }
}

if (maxCount > 0) {
    int bestStart = bestEnd - maxCount + 1;
    System.out.println("Самая длинная серия ошибок: " + maxCount);
    System.out.println("Начало серии: индекс " + bestStart);
    System.out.println("Конец серии: индекс " + bestEnd);
} else {
    System.out.println("Серий ошибок нет");
}`,
    python: `status_codes = [200, 500, 404, 502, 200, 503, 500, 501, 404, 200]
max_count = 0
count = 0
best_end = -1

for i in range(len(status_codes)):
    if status_codes[i] >= 400:
        count += 1
        if count > max_count:
            max_count = count
            best_end = i
    else:
        count = 0

if max_count > 0:
    best_start = best_end - max_count + 1
    print("Самая длинная серия ошибок:", max_count)
    print("Начало серии: индекс", best_start)
    print("Конец серии: индекс", best_end)
else:
    print("Серий ошибок нет")`
  },
  {
    id: 'status-transitions',
    level: 'medium',
    topic: 'Переходы',
    title: 'Переходы статусов запросов',
    condition: 'Для каждой соседней пары статусов определите переход: СТАБИЛЬНО, ОШИБКА КЛИЕНТА, ОШИБКА СЕРВЕРА, ОШИБКА ПРОДОЛЖАЕТСЯ или ВОССТАНОВЛЕНО.',
    data: {
      java: 'int[] statusCodes = {200, 200, 500, 503, 200, 404, 200, 502, 502, 201};',
      python: 'status_codes = [200, 200, 500, 503, 200, 404, 200, 502, 502, 201]'
    },
    java: `int[] statusCodes = {200, 200, 500, 503, 200, 404, 200, 502, 502, 201};

for (int i = 1; i < statusCodes.length; i++) {
    int previous = statusCodes[i - 1];
    int current = statusCodes[i];

    boolean previousOk = previous >= 200 && previous < 300;
    boolean currentOk = current >= 200 && current < 300;
    boolean previousError = previous >= 400 && previous < 600;
    boolean currentError = current >= 400 && current < 600;

    String transition = "";

    if (previousOk && currentError) {
        transition = current >= 400 && current < 500
                ? "ОШИБКА КЛИЕНТА"
                : "ОШИБКА СЕРВЕРА";
    } else if (previousError && currentError) {
        transition = "ОШИБКА ПРОДОЛЖАЕТСЯ";
    } else if (previousError && currentOk) {
        transition = "ВОССТАНОВЛЕНО";
    } else if (previousOk && currentOk) {
        transition = "СТАБИЛЬНО";
    }

    if (!transition.isEmpty()) {
        System.out.println(previous + " → " + current + " → " + transition);
    }
}`,
    python: `status_codes = [200, 200, 500, 503, 200, 404, 200, 502, 502, 201]

for i in range(1, len(status_codes)):
    previous = status_codes[i - 1]
    current = status_codes[i]

    previous_ok = 200 <= previous < 300
    current_ok = 200 <= current < 300
    previous_error = 400 <= previous < 600
    current_error = 400 <= current < 600

    transition = ""

    if previous_ok and current_error:
        transition = "ОШИБКА КЛИЕНТА" if 400 <= current < 500 else "ОШИБКА СЕРВЕРА"
    elif previous_error and current_error:
        transition = "ОШИБКА ПРОДОЛЖАЕТСЯ"
    elif previous_error and current_ok:
        transition = "ВОССТАНОВЛЕНО"
    elif previous_ok and current_ok:
        transition = "СТАБИЛЬНО"

    if transition:
        print(previous, "→", current, "→", transition)`
  }
];
