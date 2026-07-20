package com.bugdetector.backend.rules;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Java port of the frontend's buildRules(lang) function
 * (src/services/analysisEngine.js) so the backend can independently detect
 * the same categories of issues the client-side engine knows about,
 * regardless of which language is submitted.
 */
@Component
public class RuleEngine {

    public List<Rule> getRules(String language) {
        if (language == null) {
            return Collections.emptyList();
        }
        switch (language.toLowerCase()) {
            case "python":
                return pythonRules();
            case "javascript":
            case "typescript":
                return jsRules();
            case "java":
                return javaRules();
            case "go":
                return goRules();
            case "c":
                return cRules();
            default:
                return Collections.emptyList();
        }
    }

    private List<Rule> pythonRules() {
        List<Rule> rules = new ArrayList<>();
        rules.add(new Rule(
                "except\\s*:",
                "Bare except clause",
                "A bare `except:` catches every possible exception, including `KeyboardInterrupt` and `SystemExit`. This can hide bugs and make programs hard to stop.",
                "warning",
                "Catch a specific exception type",
                "except:",
                "except Exception as e:\n    logging.error(\"Unexpected error: %s\", e)"
        ));
        rules.add(new Rule(
                "password\\s*=\\s*[\"'][^\"']+[\"']",
                "Hardcoded credential",
                "Storing secrets directly in source code risks leaking them via version control.",
                "critical",
                "Load secrets from an environment variable",
                "password = \"hardcoded_secret_123\"",
                "password = os.environ[\"APP_PASSWORD\"]"
        ));
        rules.add(new Rule(
                "eval\\s*\\(",
                "Use of eval()",
                "`eval()` executes arbitrary Python code, which is a serious security risk if the input comes from user data.",
                "critical",
                "Replace eval() with a safe alternative",
                "eval(",
                "ast.literal_eval("
        ));
        rules.add(new Rule(
                "open\\s*\\([^)]+\\)(?!\\s*(?:as|,))",
                "File opened without context manager",
                "Opening a file without a `with` statement means it may not be closed if an exception occurs, causing a resource leak.",
                "warning",
                "Use a with statement to guarantee the file is closed",
                "f = open(\"data.txt\", \"r\")",
                "with open(\"data.txt\", \"r\") as f:\n    data = f.read()"
        ));
        return rules;
    }

    private List<Rule> jsRules() {
        List<Rule> rules = new ArrayList<>();
        rules.add(new Rule(
                "==(?!=)",
                "Loose equality (==)",
                "Using `==` instead of `===` allows type coercion, which can lead to subtle bugs (e.g. `0 == \"\"` is `true`).",
                "warning",
                "Use strict equality (===)",
                "==",
                "==="
        ));
        rules.add(new Rule(
                "eval\\s*\\(",
                "Use of eval()",
                "`eval()` executes arbitrary JavaScript, creating XSS and injection risks.",
                "critical",
                "Remove eval() and use a safe alternative",
                "eval(",
                "JSON.parse("
        ));
        rules.add(new Rule(
                "var\\s+",
                "Use of var",
                "`var` is function-scoped and hoisted, which can cause unexpected behavior. Prefer `let` or `const`.",
                "warning",
                "Replace var with let or const",
                "var ",
                "const "
        ));
        rules.add(new Rule(
                "console\\.log\\s*\\(",
                "console.log() in production code",
                "Leaving `console.log()` calls in production can expose sensitive data and slow down the browser.",
                "warning",
                "Remove or replace with a proper logger",
                "console.log(",
                "logger.debug("
        ));
        return rules;
    }

    private List<Rule> javaRules() {
        List<Rule> rules = new ArrayList<>();
        rules.add(new Rule(
                "catch\\s*\\(\\s*Exception\\s+\\w+\\s*\\)\\s*\\{\\s*\\}",
                "Empty catch block",
                "An empty catch block silently swallows exceptions, making debugging very hard.",
                "critical",
                "Log the exception",
                "catch (Exception e) {\n        }",
                "catch (Exception e) {\n            logger.error(\"riskyCall failed\", e);\n        }"
        ));
        rules.add(new Rule(
                "password\\s*=\\s*[\"'][^\"']+[\"']",
                "Hardcoded credential",
                "Storing secrets directly in source code risks leaking them via version control.",
                "critical",
                "Load secrets from a config/secret manager",
                "String password = \"hardcoded_secret_123\";",
                "String password = System.getenv(\"APP_PASSWORD\");"
        ));
        return rules;
    }

    private List<Rule> goRules() {
        List<Rule> rules = new ArrayList<>();
        rules.add(new Rule(
                "data, err := readFile\\(\"data\\.txt\"\\)\\s*\\n\\s*fmt\\.Println\\(data\\)",
                "Unchecked error return",
                "Go functions returning `error` should have that error checked immediately.",
                "critical",
                "Check the error before continuing",
                "data, err := readFile(\"data.txt\")\n    fmt.Println(data)",
                "data, err := readFile(\"data.txt\")\n    if err != nil {\n        log.Fatalf(\"read failed: %v\", err)\n    }\n    fmt.Println(data)"
        ));
        rules.add(new Rule(
                "user := users\\[id\\]\\s*\\n\\s*fmt\\.Println\\(user\\.Name\\)",
                "Possible nil map value access",
                "Looking up a key in a map of pointers returns `nil` if missing.",
                "critical",
                "Check for nil before use",
                "user := users[id]\n    fmt.Println(user.Name)",
                "user, ok := users[id]\n    if !ok || user == nil {\n        fmt.Println(\"user not found\")\n        return\n    }\n    fmt.Println(user.Name)"
        ));
        return rules;
    }

    private List<Rule> cRules() {
        List<Rule> rules = new ArrayList<>();
        rules.add(new Rule(
                "strcpy\\(buffer, input\\);",
                "Unsafe `strcpy` \u2014 buffer overflow risk",
                "`strcpy` doesn't check the destination buffer's size.",
                "critical",
                "Use a bounded copy and guarantee null-termination",
                "strcpy(buffer, input);",
                "strncpy(buffer, input, sizeof(buffer) - 1);\n    buffer[sizeof(buffer) - 1] = '\\0';"
        ));
        rules.add(new Rule(
                "char\\s*\\*password\\s*=\\s*\"[^\"]+\";",
                "Hardcoded credential",
                "Storing secrets directly in source code risks leaking them via version control.",
                "critical",
                "Load secrets from an environment variable",
                "char *password = \"hardcoded_secret_123\";",
                "char *password = getenv(\"APP_PASSWORD\");"
        ));
        return rules;
    }
}
