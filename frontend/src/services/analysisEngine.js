export function escapeHtml(str) {
  return str.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

export function findLineNumber(code, matchIndex) {
  return code.slice(0, matchIndex).split('\n').length;
}

export function buildRules(lang) {
  if (lang === 'python') {
    return [
      {
        re: /except\s*:/g,
        title: 'Bare except clause',
        desc: 'A bare `except:` catches every possible exception, including `KeyboardInterrupt` and `SystemExit`. This can hide bugs and make programs hard to stop.',
        sev: 'warning',
        fixTitle: 'Catch a specific exception type',
        find: 'except:',
        fix: 'except Exception as e:\n    logging.error("Unexpected error: %s", e)',
      },
      {
        re: /password\s*=\s*["'][^"']+["']/gi,
        title: 'Hardcoded credential',
        desc: 'Storing secrets directly in source code risks leaking them via version control.',
        sev: 'critical',
        fixTitle: 'Load secrets from an environment variable',
        find: 'password = "hardcoded_secret_123"',
        fix: 'password = os.environ["APP_PASSWORD"]',
      },
      {
        re: /eval\s*\(/g,
        title: 'Use of eval()',
        desc: '`eval()` executes arbitrary Python code, which is a serious security risk if the input comes from user data.',
        sev: 'critical',
        fixTitle: 'Replace eval() with a safe alternative',
        find: 'eval(',
        fix: 'ast.literal_eval(',
      },
      {
        re: /open\s*\([^)]+\)(?!\s*(?:as|,))/g,
        title: 'File opened without context manager',
        desc: 'Opening a file without a `with` statement means it may not be closed if an exception occurs, causing a resource leak.',
        sev: 'warning',
        fixTitle: 'Use a with statement to guarantee the file is closed',
        find: 'f = open("data.txt", "r")',
        fix: 'with open("data.txt", "r") as f:\n    data = f.read()',
      },
    ];
  }
  if (lang === 'javascript' || lang === 'typescript') {
    return [
      {
        re: /==(?!=)/g,
        title: 'Loose equality (==)',
        desc: 'Using `==` instead of `===` allows type coercion, which can lead to subtle bugs (e.g. `0 == ""` is `true`).',
        sev: 'warning',
        fixTitle: 'Use strict equality (===)',
        find: '==',
        fix: '===',
      },
      {
        re: /eval\s*\(/g,
        title: 'Use of eval()',
        desc: '`eval()` executes arbitrary JavaScript, creating XSS and injection risks.',
        sev: 'critical',
        fixTitle: 'Remove eval() and use a safe alternative',
        find: 'eval(',
        fix: 'JSON.parse(',
      },
      {
        re: /var\s+/g,
        title: 'Use of var',
        desc: '`var` is function-scoped and hoisted, which can cause unexpected behavior. Prefer `let` or `const`.',
        sev: 'warning',
        fixTitle: 'Replace var with let or const',
        find: 'var ',
        fix: 'const ',
      },
      {
        re: /console\.log\s*\(/g,
        title: 'console.log() in production code',
        desc: 'Leaving `console.log()` calls in production can expose sensitive data and slow down the browser.',
        sev: 'warning',
        fixTitle: 'Remove or replace with a proper logger',
        find: 'console.log(',
        fix: 'logger.debug(',
      },
    ];
  }
  if (lang === 'java') {
    return [
      {
        re: /catch\s*\(\s*Exception\s+\w+\s*\)\s*\{\s*\}/g,
        title: 'Empty catch block',
        desc: 'An empty catch block silently swallows exceptions, making debugging very hard.',
        sev: 'critical',
        fixTitle: 'Log the exception',
        find: 'catch (Exception e) {\n        }',
        fix: 'catch (Exception e) {\n            logger.error("riskyCall failed", e);\n        }',
      },
      {
        re: /password\s*=\s*["'][^"']+["']/gi,
        title: 'Hardcoded credential',
        desc: 'Storing secrets directly in source code risks leaking them via version control.',
        sev: 'critical',
        fixTitle: 'Load secrets from a config/secret manager',
        find: 'String password = "hardcoded_secret_123";',
        fix: 'String password = System.getenv("APP_PASSWORD");',
      },
    ];
  }
  if (lang === 'go') {
    return [
      {
        re: /data, err := readFile\("data\.txt"\)\s*\n\s*fmt\.Println\(data\)/g,
        title: 'Unchecked error return',
        desc: 'Go functions returning `error` should have that error checked immediately.',
        sev: 'critical',
        fixTitle: 'Check the error before continuing',
        find: 'data, err := readFile("data.txt")\n    fmt.Println(data)',
        fix: 'data, err := readFile("data.txt")\n    if err != nil {\n        log.Fatalf("read failed: %v", err)\n    }\n    fmt.Println(data)',
      },
      {
        re: /user := users\[id\]\s*\n\s*fmt\.Println\(user\.Name\)/g,
        title: 'Possible nil map value access',
        desc: 'Looking up a key in a map of pointers returns `nil` if missing.',
        sev: 'critical',
        fixTitle: 'Check for nil before use',
        find: 'user := users[id]\n    fmt.Println(user.Name)',
        fix: 'user, ok := users[id]\n    if !ok || user == nil {\n        fmt.Println("user not found")\n        return\n    }\n    fmt.Println(user.Name)',
      },
    ];
  }
  if (lang === 'c') {
    return [
      {
        re: /strcpy\(buffer, input\);/g,
        title: 'Unsafe `strcpy` — buffer overflow risk',
        desc: '`strcpy` doesn\'t check the destination buffer\'s size.',
        sev: 'critical',
        fixTitle: 'Use a bounded copy and guarantee null-termination',
        find: 'strcpy(buffer, input);',
        fix: 'strncpy(buffer, input, sizeof(buffer) - 1);\n    buffer[sizeof(buffer) - 1] = \'\\0\';',
      },
      {
        re: /char\s*\*password\s*=\s*"[^"]+";/g,
        title: 'Hardcoded credential',
        desc: 'Storing secrets directly in source code risks leaking them via version control.',
        sev: 'critical',
        fixTitle: 'Load secrets from an environment variable',
        find: 'char *password = "hardcoded_secret_123";',
        fix: 'char *password = getenv("APP_PASSWORD");',
      },
    ];
  }
  return [];
}
