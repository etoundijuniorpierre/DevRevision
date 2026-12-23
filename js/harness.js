/* RévisionDev — génération des harnais de test pour chaque langage.
 * Formes d'exercices exécutables :
 *  - kind 'fn'     : une fonction + signature typée + tests [[args], attendu]   (tous les langages)
 *  - kind 'checks' : code libre (classes...) + vérifications {p: préparation, e: expression, x: attendu}  (Python, Java, JS/TS, Dart)
 *  - kind 'io'     : programme complet ; tests [entrée standard, sortie attendue]  (tous les langages, Bash compris)
 * Le harnais imprime les résultats : soit une ligne "@@RESULTS@@[...]", soit une ligne "@@R@@{...}" par test
 * (C, C++, Rust, Go, C#, Kotlin : les résultats déjà imprimés survivent à un plantage).
 */
(function () {
  const MARK = '@@RESULTS@@';
  const RMARK = '@@R@@';

  const LANGS = {
    python:     { label: 'Python',      run: 'python', cm: 'python',                 indent: 4, ext: 'py' },
    java:       { label: 'Java',        run: 'java',   cm: 'text/x-java',            indent: 4, ext: 'java' },
    kotlin:     { label: 'Kotlin',      run: 'kotlin', cm: 'text/x-kotlin',          indent: 4, ext: 'kt' },
    csharp:     { label: 'C#',          run: 'csharp', cm: 'text/x-csharp',          indent: 4, ext: 'cs' },
    go:         { label: 'Go',          run: 'go',     cm: 'text/x-go',              indent: 4, ext: 'go' },
    rust:       { label: 'Rust',        run: 'rust',   cm: 'rust',                   indent: 4, ext: 'rs' },
    c:          { label: 'C',           run: 'c',      cm: 'text/x-csrc',            indent: 4, ext: 'c' },
    cpp:        { label: 'C++',         run: 'cpp',    cm: 'text/x-c++src',          indent: 4, ext: 'cpp' },
    javascript: { label: 'JavaScript',  run: 'worker', cm: 'javascript',             indent: 2, ext: 'js' },
    typescript: { label: 'TypeScript',  run: 'worker', cm: 'text/typescript',        indent: 2, ext: 'ts' },
    react:      { label: 'React (TSX)', run: 'worker', cm: { name: 'jsx', base: { name: 'javascript', typescript: true } }, indent: 2, ext: 'tsx' },
    angular:    { label: 'Angular (TS)',run: 'worker', cm: 'text/typescript',        indent: 2, ext: 'ts' },
    dart:       { label: 'Dart',        run: 'dart',   cm: 'dart',                   indent: 2, ext: 'dart' },
    bash:       { label: 'Bash',        run: 'bash',   cm: 'shell',                  indent: 2, ext: 'sh' },
    sql:        { label: 'SQL (SQLite)', run: 'sql',   cm: 'text/x-sql',             indent: 2, ext: 'sql' },
    html:       { label: 'HTML & CSS',  run: 'web',    cm: 'htmlmixed',              indent: 2, ext: 'html' },
  };

  const snake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
  const pascal = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // "nums:int[], k:int -> int"  =>  {params:[['nums','int[]'],['k','int']], ret:'int'}
  function parseSig(sig) {
    const [p, r] = sig.split('->').map((x) => x.trim());
    const params = p ? p.split(',').map((x) => x.trim().split(':').map((y) => y.trim())) : [];
    return { params, ret: r };
  }

  const T = {
    python: { int: 'int', long: 'int', float: 'float', bool: 'bool', str: 'str', 'int[]': 'list[int]', 'float[]': 'list[float]',
      'str[]': 'list[str]', 'bool[]': 'list[bool]', 'int[][]': 'list[list[int]]', 'str[][]': 'list[list[str]]', map: 'dict[str, int]' },
    java: { int: 'int', long: 'long', float: 'double', bool: 'boolean', str: 'String', 'int[]': 'int[]', 'float[]': 'double[]',
      'str[]': 'String[]', 'bool[]': 'boolean[]', 'int[][]': 'int[][]', 'str[][]': 'String[][]', map: 'Map<String, Integer>' },
    ts: { int: 'number', long: 'number', float: 'number', bool: 'boolean', str: 'string', 'int[]': 'number[]', 'float[]': 'number[]',
      'str[]': 'string[]', 'bool[]': 'boolean[]', 'int[][]': 'number[][]', 'str[][]': 'string[][]', map: 'Record<string, number>' },
    dart: { int: 'int', long: 'int', float: 'double', bool: 'bool', str: 'String', 'int[]': 'List<int>', 'float[]': 'List<double>',
      'str[]': 'List<String>', 'bool[]': 'List<bool>', 'int[][]': 'List<List<int>>', 'str[][]': 'List<List<String>>', map: 'Map<String, int>' },
    kotlin: { int: 'Int', long: 'Long', float: 'Double', bool: 'Boolean', str: 'String', 'int[]': 'List<Int>', 'float[]': 'List<Double>',
      'str[]': 'List<String>', 'bool[]': 'List<Boolean>', 'int[][]': 'List<List<Int>>', 'str[][]': 'List<List<String>>', map: 'Map<String, Int>' },
    csharp: { int: 'int', long: 'long', float: 'double', bool: 'bool', str: 'string', 'int[]': 'int[]', 'float[]': 'double[]',
      'str[]': 'string[]', 'bool[]': 'bool[]', 'int[][]': 'int[][]', 'str[][]': 'string[][]', map: 'Dictionary<string, int>' },
    go: { int: 'int', long: 'int64', float: 'float64', bool: 'bool', str: 'string', 'int[]': '[]int', 'float[]': '[]float64',
      'str[]': '[]string', 'bool[]': '[]bool', 'int[][]': '[][]int', 'str[][]': '[][]string', map: 'map[string]int' },
    cpp: { int: 'int', long: 'long long', float: 'double', bool: 'bool', str: 'string', 'int[]': 'vector<int>', 'float[]': 'vector<double>',
      'str[]': 'vector<string>', 'bool[]': 'vector<bool>', 'int[][]': 'vector<vector<int>>', 'str[][]': 'vector<vector<string>>', map: 'map<string, int>' },
    // Rust : type du paramètre (emprunt) / type du retour (possédé)
    rustP: { int: 'i32', long: 'i64', float: 'f64', bool: 'bool', str: '&str', 'int[]': '&[i32]', 'float[]': '&[f64]', 'str[]': '&[String]',
      'bool[]': '&[bool]', 'int[][]': '&[Vec<i32>]', 'str[][]': '&[Vec<String>]', map: '&HashMap<String, i32>' },
    rustR: { int: 'i32', long: 'i64', float: 'f64', bool: 'bool', str: 'String', 'int[]': 'Vec<i32>', 'float[]': 'Vec<f64>', 'str[]': 'Vec<String>',
      'bool[]': 'Vec<bool>', 'int[][]': 'Vec<Vec<i32>>', 'str[][]': 'Vec<Vec<String>>', map: 'HashMap<String, i32>' },
  };
  const JAVA_DEFAULT = { int: '0', long: '0L', float: '0.0', bool: 'false', str: '""', 'int[]': 'new int[0]', 'float[]': 'new double[0]',
    'str[]': 'new String[0]', 'bool[]': 'new boolean[0]', 'int[][]': 'new int[0][0]', 'str[][]': 'new String[0][0]', map: 'new HashMap<>()' };
  const DART_DEFAULT = { int: '0', long: '0', float: '0.0', bool: 'false', str: "''", 'int[]': '[]', 'float[]': '[]', 'str[]': '[]',
    'bool[]': '[]', 'int[][]': '[]', 'str[][]': '[]', map: '{}' };
  const GO_DEFAULT = { int: '0', long: '0', float: '0', bool: 'false', str: '""', 'int[]': 'nil', 'float[]': 'nil', 'str[]': 'nil',
    'bool[]': 'nil', 'int[][]': 'nil', 'str[][]': 'nil', map: 'nil' };

  // ---------- C : types (les tableaux passent avec leur taille) ----------
  const C_SCALAR = { int: 'int', long: 'long long', float: 'double', bool: 'bool', str: 'const char*' };
  const C_ELEM = { 'int[]': 'int', 'float[]': 'double', 'str[]': 'const char*', 'bool[]': 'bool' };
  const C_RET = { int: 'int', long: 'long long', float: 'double', bool: 'bool', str: 'char*', 'int[]': 'int*', 'float[]': 'double*',
    'str[]': 'char**', 'bool[]': 'bool*', 'int[][]': 'int**' };
  function cSupports(sig) {
    const s = parseSig(sig);
    return s.params.every(([, t]) => C_SCALAR[t] || C_ELEM[t] || t === 'int[][]') && !!C_RET[s.ret];
  }
  function cParams(sig) {
    const s = parseSig(sig);
    const ps = [];
    s.params.forEach(([n0, t]) => {
      const n = snake(n0);
      if (C_SCALAR[t]) ps.push(`${C_SCALAR[t]} ${n}`);
      else if (C_ELEM[t]) ps.push(`const ${C_ELEM[t] === 'const char*' ? 'char*' : C_ELEM[t]}* ${n}`, `int ${n}_size`);
      else if (t === 'int[][]') ps.push(`int** ${n}`, `int ${n}_size`, `int* ${n}_col_size`);
    });
    if (/\[\]$/.test(s.ret)) ps.push('int* return_size');
    if (s.ret === 'int[][]') ps.push('int** return_col_sizes');
    return ps.join(', ');
  }
  const C_INCLUDES = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n#include <ctype.h>\n#include <math.h>\n';
  const CPP_INCLUDES = '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <unordered_map>\n#include <set>\n#include <unordered_set>\n#include <algorithm>\n#include <numeric>\n#include <cmath>\n#include <sstream>\n#include <stack>\n#include <queue>\nusing namespace std;\n';
  const RUST_PRELUDE = '#![allow(unused)]\nuse std::collections::{HashMap, HashSet, BTreeMap, BTreeSet, VecDeque};\n';
  const CS_USINGS = 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nusing System.Text;\n';

  // ---------- littéraux ----------
  const cStr = (s) => '"' + Array.from(String(s)).map((ch) => {
    if (ch === '\\') return '\\\\'; if (ch === '"') return '\\"'; if (ch === '\n') return '\\n'; if (ch === '\r') return '\\r'; if (ch === '\t') return '\\t';
    const c = ch.codePointAt(0); return c < 32 ? '\\x' + c.toString(16).padStart(2, '0') + '""' : ch;
  }).join('') + '"';
  const ktStr = (s) => JSON.stringify(String(s)).replace(/\$/g, '\\$');
  const numF = (v) => (Number.isInteger(v) ? v + '.0' : String(v));
  function javaLit(v, t) {
    switch (t) {
      case 'int': return String(v);
      case 'long': return v + 'L';
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return JSON.stringify(v);
      case 'int[]': return 'new int[]{' + v.join(', ') + '}';
      case 'float[]': return 'new double[]{' + v.map((x) => javaLit(x, 'float')).join(', ') + '}';
      case 'str[]': return 'new String[]{' + v.map((x) => JSON.stringify(x)).join(', ') + '}';
      case 'bool[]': return 'new boolean[]{' + v.join(', ') + '}';
      case 'int[][]': return 'new int[][]{' + v.map((r) => '{' + r.join(', ') + '}').join(', ') + '}';
      case 'str[][]': return 'new String[][]{' + v.map((r) => '{' + r.map((x) => JSON.stringify(x)).join(', ') + '}').join(', ') + '}';
      case 'map': return 'J.mapSI(' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ', ' + x).join(', ') + ')';
    }
    throw new Error('type java inconnu ' + t);
  }
  const dartStr = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\$/g, '\\$').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + "'";
  function dartLit(v, t) {
    switch (t) {
      case 'int': case 'long': return String(v);
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return dartStr(v);
      case 'int[]': return '<int>[' + v.join(', ') + ']';
      case 'float[]': return '<double>[' + v.map(numF).join(', ') + ']';
      case 'str[]': return '<String>[' + v.map(dartStr).join(', ') + ']';
      case 'bool[]': return '<bool>[' + v.join(', ') + ']';
      case 'int[][]': return '<List<int>>[' + v.map((r) => '<int>[' + r.join(', ') + ']').join(', ') + ']';
      case 'str[][]': return '<List<String>>[' + v.map((r) => '<String>[' + r.map(dartStr).join(', ') + ']').join(', ') + ']';
      case 'map': return '<String, int>{' + Object.entries(v).map(([k, x]) => dartStr(k) + ': ' + x).join(', ') + '}';
    }
    throw new Error('type dart inconnu ' + t);
  }
  function ktLit(v, t) {
    switch (t) {
      case 'int': return String(v);
      case 'long': return v + 'L';
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return ktStr(v);
      case 'int[]': return 'listOf<Int>(' + v.join(', ') + ')';
      case 'float[]': return 'listOf<Double>(' + v.map(numF).join(', ') + ')';
      case 'str[]': return 'listOf<String>(' + v.map(ktStr).join(', ') + ')';
      case 'bool[]': return 'listOf<Boolean>(' + v.join(', ') + ')';
      case 'int[][]': return 'listOf<List<Int>>(' + v.map((r) => ktLit(r, 'int[]')).join(', ') + ')';
      case 'str[][]': return 'listOf<List<String>>(' + v.map((r) => ktLit(r, 'str[]')).join(', ') + ')';
      case 'map': return 'mapOf<String, Int>(' + Object.entries(v).map(([k, x]) => ktStr(k) + ' to ' + x).join(', ') + ')';
    }
    throw new Error('type kotlin inconnu ' + t);
  }
  function csLit(v, t) {
    switch (t) {
      case 'int': return String(v);
      case 'long': return v + 'L';
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return JSON.stringify(v);
      case 'int[]': return v.length ? 'new int[]{' + v.join(', ') + '}' : 'new int[0]';
      case 'float[]': return v.length ? 'new double[]{' + v.map(numF).join(', ') + '}' : 'new double[0]';
      case 'str[]': return v.length ? 'new string[]{' + v.map((x) => JSON.stringify(x)).join(', ') + '}' : 'new string[0]';
      case 'bool[]': return v.length ? 'new bool[]{' + v.join(', ') + '}' : 'new bool[0]';
      case 'int[][]': return v.length ? 'new int[][]{' + v.map((r) => csLit(r, 'int[]')).join(', ') + '}' : 'new int[0][]';
      case 'str[][]': return v.length ? 'new string[][]{' + v.map((r) => csLit(r, 'str[]')).join(', ') + '}' : 'new string[0][]';
      case 'map': return 'new Dictionary<string, int>{' + Object.entries(v).map(([k, x]) => '{' + JSON.stringify(k) + ', ' + x + '}').join(', ') + '}';
    }
    throw new Error('type C# inconnu ' + t);
  }
  function goLit(v, t) {
    switch (t) {
      case 'int': case 'long': return String(v);
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return JSON.stringify(v);
      case 'int[]': return '[]int{' + v.join(', ') + '}';
      case 'float[]': return '[]float64{' + v.map(numF).join(', ') + '}';
      case 'str[]': return '[]string{' + v.map((x) => JSON.stringify(x)).join(', ') + '}';
      case 'bool[]': return '[]bool{' + v.join(', ') + '}';
      case 'int[][]': return '[][]int{' + v.map((r) => '{' + r.join(', ') + '}').join(', ') + '}';
      case 'str[][]': return '[][]string{' + v.map((r) => '{' + r.map((x) => JSON.stringify(x)).join(', ') + '}').join(', ') + '}';
      case 'map': return 'map[string]int{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + x).join(', ') + '}';
    }
    throw new Error('type go inconnu ' + t);
  }
  function cppLit(v, t) {
    switch (t) {
      case 'int': return String(v);
      case 'long': return v + 'LL';
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return 'std::string(' + cStr(v) + ')';
      case 'int[]': return 'std::vector<int>{' + v.join(', ') + '}';
      case 'float[]': return 'std::vector<double>{' + v.map(numF).join(', ') + '}';
      case 'str[]': return 'std::vector<std::string>{' + v.map(cStr).join(', ') + '}';
      case 'bool[]': return 'std::vector<bool>{' + v.join(', ') + '}';
      case 'int[][]': return 'std::vector<std::vector<int>>{' + v.map((r) => '{' + r.join(', ') + '}').join(', ') + '}';
      case 'str[][]': return 'std::vector<std::vector<std::string>>{' + v.map((r) => '{' + r.map(cStr).join(', ') + '}').join(', ') + '}';
      case 'map': return 'std::map<std::string, int>{' + Object.entries(v).map(([k, x]) => '{' + cStr(k) + ', ' + x + '}').join(', ') + '}';
    }
    throw new Error('type C++ inconnu ' + t);
  }
  const rsStr = (s) => JSON.stringify(String(s)).replace(/\\u([0-9a-fA-F]{4})/g, '\\u{$1}');
  function rsLit(v, t) {
    switch (t) {
      case 'int': case 'long': return String(v);
      case 'float': return numF(v);
      case 'bool': return v ? 'true' : 'false';
      case 'str': return rsStr(v);
      case 'int[]': return '&[' + v.join(', ') + ']';
      case 'float[]': return '&[' + v.map(numF).join(', ') + ']';
      case 'str[]': return '&[' + v.map((x) => rsStr(x) + '.to_string()').join(', ') + ']';
      case 'bool[]': return '&[' + v.join(', ') + ']';
      case 'int[][]': return '&[' + v.map((r) => 'vec![' + r.join(', ') + ']').join(', ') + ']';
      case 'str[][]': return '&[' + v.map((r) => 'vec![' + r.map((x) => rsStr(x) + '.to_string()').join(', ') + ']').join(', ') + ']';
      case 'map': return '&std::collections::HashMap::from([' + Object.entries(v).map(([k, x]) => '(' + rsStr(k) + '.to_string(), ' + x + ')').join(', ') + '])';
    }
    throw new Error('type rust inconnu ' + t);
  }

  // ---------- noms et signatures ----------
  const langKey = (lang) => ({ python: 'py', java: 'java', javascript: 'js', typescript: 'ts', dart: 'dart', react: 'react', angular: 'angular',
    kotlin: 'kt', csharp: 'cs', go: 'go', rust: 'rs', c: 'c', cpp: 'cpp', bash: 'sh' }[lang]);
  function fnName(ex, lang) {
    if (['python', 'rust', 'c', 'cpp'].includes(lang)) return snake(ex.fn);
    if (lang === 'csharp') return pascal(ex.fn);
    return ex.fn;
  }
  function header(ex, lang) {
    const sig = parseSig(ex.sig);
    const name = fnName(ex, lang);
    switch (lang) {
      case 'python': return `def ${name}(${sig.params.map(([n, t]) => `${snake(n)}: ${T.python[t]}`).join(', ')}) -> ${T.python[sig.ret]}:`;
      case 'java': return `public static ${T.java[sig.ret]} ${name}(${sig.params.map(([n, t]) => `${T.java[t]} ${n}`).join(', ')})`;
      case 'typescript': return `function ${name}(${sig.params.map(([n, t]) => `${n}: ${T.ts[t]}`).join(', ')}): ${T.ts[sig.ret]}`;
      case 'javascript': return `function ${name}(${sig.params.map((p) => p[0]).join(', ')})`;
      case 'dart': return `${T.dart[sig.ret]} ${name}(${sig.params.map(([n, t]) => `${T.dart[t]} ${n}`).join(', ')})`;
      case 'kotlin': return `fun ${name}(${sig.params.map(([n, t]) => `${n}: ${T.kotlin[t]}`).join(', ')}): ${T.kotlin[sig.ret]}`;
      case 'csharp': return `public static ${T.csharp[sig.ret]} ${name}(${sig.params.map(([n, t]) => `${T.csharp[t]} ${n === 'base' ? '@base' : n}`).join(', ')})`;
      case 'go': return `func ${name}(${sig.params.map(([n, t]) => `${n} ${T.go[t]}`).join(', ')}) ${T.go[sig.ret]}`;
      case 'rust': return `fn ${name}(${sig.params.map(([n, t]) => `${snake(n)}: ${T.rustP[t]}`).join(', ')}) -> ${T.rustR[sig.ret]}`;
      case 'cpp': return `${T.cpp[sig.ret]} ${name}(${sig.params.map(([n, t]) => `${T.cpp[t]} ${snake(n)}`).join(', ')})`;
      case 'c': return `${C_RET[sig.ret]} ${name}(${cParams(ex.sig)})`;
    }
    return '';
  }
  // la fonction est-elle disponible pour ce langage (types pris en charge) ?
  function supports(ex, lang) {
    if (lang === 'c') return cSupports(ex.sig);
    return true;
  }
  const GO_PKGS = ['strings', 'sort', 'math', 'strconv', 'unicode', 'fmt', 'slices', 'maps', 'regexp', 'bytes'];
  function goImports(src) {
    const used = GO_PKGS.filter((p) => new RegExp('\\b' + p + '\\.').test(src));
    if (!used.length) return '';
    return used.length === 1 ? `import "${used[0]}"\n\n` : `import (\n${used.map((p) => `\t"${p}"`).join('\n')}\n)\n\n`;
  }

  // ---------- code de départ ----------
  function starter(ex, lang) {
    if (ex.kind === 'sql') return ex.starter || '-- Écrivez votre requête SQL ici (Ctrl+Entrée pour tester)\n';
    if (ex.kind === 'web') return ex.starter || '';
    if (ex.kind === 'checks' || ex.kind === 'io') return (ex.starter && typeof ex.starter === 'object' ? ex.starter[langKey(lang)] : ex.starter) || IO_START[lang] || '';
    const sig = parseSig(ex.sig);
    const todo = 'À vous de jouer !';
    const h = header(ex, lang);
    switch (lang) {
      case 'python': return `${h}\n    # ${todo}\n    pass\n`;
      case 'java': return `import java.util.*;\n\nclass Solution {\n    ${h} {\n        // ${todo}\n        return ${JAVA_DEFAULT[sig.ret]};\n    }\n}\n`;
      case 'javascript': case 'typescript': return `${h} {\n  // ${todo}\n}\n`;
      case 'dart': return `${h} {\n  // ${todo}\n  return ${DART_DEFAULT[sig.ret]};\n}\n`;
      case 'kotlin': return `${h} {\n    // ${todo}\n    TODO()\n}\n`;
      case 'csharp': return `${CS_USINGS}\npublic static class Solution\n{\n    ${h}\n    {\n        // ${todo}\n        return default;\n    }\n}\n`;
      case 'go': return `package main\n\n${h} {\n\t// ${todo}\n\treturn ${GO_DEFAULT[sig.ret]}\n}\n`;
      case 'rust': return `${RUST_PRELUDE}\n${h} {\n    // ${todo}\n    todo!()\n}\n`;
      case 'cpp': return `${CPP_INCLUDES}\n${h} {\n    // ${todo}\n    return {};\n}\n`;
      case 'c': {
        const ret = /\[\]$/.test(sig.ret) ? '*return_size = 0;\n    return NULL;' : `return ${{ int: '0', long: '0', float: '0.0', bool: 'false', str: 'NULL' }[sig.ret]};`;
        return `${C_INCLUDES}\n${h} {\n    // ${todo}\n    ${ret}\n}\n`;
      }
    }
    return '';
  }
  const IO_START = {
    python: '# Lisez l\'entrée avec input(), affichez avec print()\n', bash: '#!/bin/bash\n# Lisez l\'entrée avec read, affichez avec echo\n',
    c: '#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n', cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}\n',
    go: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t\n\tfmt.Println()\n}\n', rust: 'use std::io::{self, Read};\n\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_to_string(&mut s).unwrap();\n    \n}\n',
    javascript: '// input contient toute l\'entrée standard\nconst lignes = input.trim().split(\'\\n\');\n',
  };

  // Une solution "corps seulement" est enveloppée dans la signature.
  function solution(ex, lang) {
    if (ex.kind === 'sql' || ex.kind === 'web') return ex.sol ? ex.sol.replace(/^\n/, '') : null;
    const key = langKey(lang);
    if (ex.kind === 'checks' || ex.kind === 'io') {
      const raw = typeof ex.sol === 'string' ? ex.sol : ex.sol && ex.sol[key];
      return raw == null ? null : raw.replace(/^\n/, '');
    }
    let raw = ex[key];
    if (raw == null && lang === 'typescript') raw = ex.js;          // le corps JavaScript convient aussi en TypeScript
    if (raw == null) return null;
    const src = raw.replace(/^\n/, '').replace(/\s+$/, '');
    const name = fnName(ex, lang);
    const h = header(ex, lang);
    const ind = (s, n, ch) => s.split('\n').map((l) => (l.trim() ? (ch || ' ').repeat(n) + l : l)).join('\n');
    switch (lang) {
      case 'python': return new RegExp('^def ' + name + '\\(', 'm').test(src) ? src + '\n' : `${h}\n${ind(src, 4)}\n`;
      case 'java': return /class Solution/.test(src) ? src + '\n' : `import java.util.*;\nimport java.util.stream.*;\n\nclass Solution {\n    ${h} {\n${ind(src, 8)}\n    }\n}\n`;
      case 'javascript': case 'typescript':
        return new RegExp('function ' + name + '\\b|(const|let) ' + name + '\\b').test(src) ? src + '\n' : `${h} {\n${ind(src, 2)}\n}\n`;
      case 'dart': return new RegExp('^[\\w<>, ?]+\\s+' + name + '\\s*\\(', 'm').test(src) ? src + '\n' : `${h} {\n${ind(src, 2)}\n}\n`;
      case 'kotlin': return new RegExp('fun ' + name + '\\(').test(src) ? src + '\n' : `${h} {\n${ind(src, 4)}\n}\n`;
      case 'csharp': return /class Solution/.test(src) ? src + '\n' : `${CS_USINGS}\npublic static class Solution\n{\n    ${h}\n    {\n${ind(src, 8)}\n    }\n}\n`;
      case 'go': return /^package /m.test(src) ? src + '\n' : `package main\n\n${goImports(src)}${h} {\n${ind(src, 1, '\t')}\n}\n`;
      case 'rust': return new RegExp('fn ' + name + '\\s*\\(').test(src) ? (/HashMap/.test(src) && !/use std::collections/.test(src) ? RUST_PRELUDE : '') + src + '\n' : `${RUST_PRELUDE}\n${h} {\n${ind(src, 4)}\n}\n`;
      case 'cpp': return /#include/.test(src) ? src + '\n' : `${CPP_INCLUDES}\n${h} {\n${ind(src, 4)}\n}\n`;
      case 'c': return /#include/.test(src) ? src + '\n' : `${C_INCLUDES}\n${h} {\n${ind(src, 4)}\n}\n`;
    }
    return src;
  }

  // ---------- harnais ----------
  function pick(ex, which) {
    if (ex.kind === 'sql') {
      const l = [{ v: 0, label: 'Données de la base' }, { v: 1, label: 'Base enrichie de nouvelles lignes (test caché)' }];
      return which === 'examples' ? l.slice(0, 1) : l;
    }
    const list = ex.kind === 'fn' || ex.kind === 'io' ? ex.t : ex.checks;
    const n = ex.nex != null ? ex.nex : Math.min(3, list.length);
    return which === 'examples' ? list.slice(0, n) : list;
  }

  const PY_CONV = `
import json as __json
def __conv(o):
    if o is None or isinstance(o, (bool, int, str)):
        return o
    if isinstance(o, float):
        return None if o != o else o
    if isinstance(o, dict):
        return {str(k): __conv(v) for k, v in o.items()}
    if isinstance(o, (set, frozenset)):
        try:
            return [__conv(x) for x in sorted(o)]
        except TypeError:
            return [__conv(x) for x in o]
    if isinstance(o, (list, tuple)) or hasattr(o, '__iter__') and not hasattr(o, '__dict__'):
        return [__conv(x) for x in o]
    return repr(o)
def raises(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "none"
__res = []
def __add(f):
    try:
        __res.append({"ok": True, "v": __conv(f())})
    except Exception as e:
        __res.append({"ok": False, "err": type(e).__name__ + ": " + str(e)})
`;

  function harnessPython(ex, code, tests, pyver) {
    let pre = '';
    if (pyver && pyver < 3.9) pre = 'from __future__ import annotations\n';
    let h = '\n\n# ---- harnais RévisionDev ----' + PY_CONV;
    if (ex.kind === 'fn') {
      const name = snake(ex.fn);
      h += `for __a in __json.loads(${JSON.stringify(JSON.stringify(tests.map((t) => t[0])))}):\n    __add(lambda: ${name}(*__a))\n`;
    } else {
      tests.forEach((c, i) => {
        const p = (c.p || '').split('\n').map((l) => '    ' + l).join('\n');
        h += `def __t${i}():\n${c.p ? p + '\n' : ''}    return (${c.e})\n__add(__t${i})\n`;
      });
    }
    h += `print("\\n${MARK}" + __json.dumps(__res))\n`;
    return pre + code + h;
  }

  const JAVA_J = `
class J {
    static String json(Object o) {
        if (o == null) return "null";
        if (o instanceof String || o instanceof Character) return str(String.valueOf(o));
        if (o instanceof Boolean) return o.toString();
        if (o instanceof Double || o instanceof Float) {
            double d = ((Number) o).doubleValue();
            if (Double.isNaN(d) || Double.isInfinite(d)) return "null";
            return String.valueOf(d);
        }
        if (o instanceof Number) return o.toString();
        if (o.getClass().isArray()) {
            int n = java.lang.reflect.Array.getLength(o);
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < n; i++) { if (i > 0) sb.append(','); sb.append(json(java.lang.reflect.Array.get(o, i))); }
            return sb.append(']').toString();
        }
        if (o instanceof java.util.Map) {
            StringBuilder sb = new StringBuilder("{"); boolean first = true;
            for (Object e : ((java.util.Map<?, ?>) o).entrySet()) {
                java.util.Map.Entry<?, ?> en = (java.util.Map.Entry<?, ?>) e;
                if (!first) sb.append(','); first = false;
                sb.append(str(String.valueOf(en.getKey()))).append(':').append(json(en.getValue()));
            }
            return sb.append('}').toString();
        }
        if (o instanceof Iterable) {
            StringBuilder sb = new StringBuilder("["); boolean first = true;
            for (Object x : (Iterable<?>) o) { if (!first) sb.append(','); first = false; sb.append(json(x)); }
            return sb.append(']').toString();
        }
        if (o instanceof java.util.Optional) {
            java.util.Optional<?> op = (java.util.Optional<?>) o;
            return op.isPresent() ? json(op.get()) : "null";
        }
        return str(o.toString());
    }
    static String str(String s) {
        StringBuilder sb = new StringBuilder("\\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"': sb.append("\\\\\\""); break;
                case '\\\\': sb.append("\\\\\\\\"); break;
                case '\\n': sb.append("\\\\n"); break;
                case '\\r': sb.append("\\\\r"); break;
                case '\\t': sb.append("\\\\t"); break;
                default: if (c < 32) sb.append(String.format("\\\\u%04x", (int) c)); else sb.append(c);
            }
        }
        return sb.append('"').toString();
    }
    static java.util.Map<String, Integer> mapSI(Object... kv) {
        java.util.Map<String, Integer> m = new java.util.LinkedHashMap<>();
        for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], (Integer) kv[i + 1]);
        return m;
    }
    interface Action { void run() throws Throwable; }
    static String raises(Action a) {
        try { a.run(); } catch (Throwable t) { return t.getClass().getSimpleName(); }
        return "none";
    }
    static StringBuilder res = new StringBuilder("[");
    static int n = 0;
    static void ok(Object v) { if (n++ > 0) res.append(','); res.append("{\\"ok\\":true,\\"v\\":").append(json(v)).append('}'); }
    static void ko(Throwable t) { if (n++ > 0) res.append(','); res.append("{\\"ok\\":false,\\"err\\":").append(json(t.toString())).append('}'); }
}
`;

  function harnessJava(ex, code, tests) {
    let body = '';
    if (ex.kind === 'fn') {
      const sig = parseSig(ex.sig);
      tests.forEach(([args]) => {
        const a = args.map((v, i) => javaLit(v, sig.params[i][1])).join(', ');
        body += `        try { J.ok(Solution.${ex.fn}(${a})); } catch (Throwable __t) { J.ko(__t); }\n`;
      });
    } else {
      tests.forEach((c) => {
        body += `        try {\n${c.p ? '            ' + c.p.split('\n').join('\n            ') + '\n' : ''}            J.ok(${c.e});\n        } catch (Throwable __t) { J.ko(__t); }\n`;
      });
    }
    const main = `
// ---- harnais RévisionDev ----
public class Main {
    public static void main(String[] __args) throws Exception {
        System.setOut(new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8"));
${body}        System.out.println("\\n${MARK}" + J.res.append(']'));
    }
}
` + JAVA_J;
    // Le code de l'élève reste en tête : les numéros de ligne des erreurs restent justes.
    const user = code.replace(/(^|\n)(\s*)public\s+((?:final\s+|abstract\s+)*(?:class|interface|enum)\s)/g, '$1$2$3');
    return user + '\n' + main;
  }

  const JS_FN = (fn, args) => `${fn}(${args.map((a) => JSON.stringify(a)).join(', ')})`;
  function harnessJS(ex, code, tests, lang) {
    const typed = lang && lang !== 'javascript';
    let h = `\n;// ---- harnais RévisionDev ----\n__h.p = (async () => {\n  const __res${typed ? ': any[]' : ''} = [];\n`;
    if (ex.kind === 'fn') {
      tests.forEach(([args]) => {
        h += `  try { __res.push({ ok: true, v: __ser(await (${JS_FN(ex.fn, args)})) }); } catch (__e) { __res.push({ ok: false, err: __errmsg(__e) }); }\n`;
      });
    } else {
      tests.forEach((c) => {
        h += `  try {\n${c.p ? '    ' + c.p.split('\n').join('\n    ') + '\n' : ''}    __res.push({ ok: true, v: __ser(await (${c.e})) });\n  } catch (__e) { __res.push({ ok: false, err: __errmsg(__e) }); }\n`;
      });
    }
    h += '  return __res;\n})();\n';
    return code + h;
  }

  const DART_CONV = `
// ---- harnais RévisionDev ----
dynamic rdConv__(dynamic o) {
  if (o == null || o is num || o is String || o is bool) return o is double && (o.isNaN || o.isInfinite) ? null : o;
  if (o is Map) return o.map((k, v) => MapEntry(k.toString(), rdConv__(v)));
  if (o is Iterable) return o.map(rdConv__).toList();
  return o.toString();
}
String raises(Function f) {
  try { f(); } catch (e) { return e.runtimeType.toString(); }
  return 'none';
}
final rdRes__ = <dynamic>[];
Future<void> rdAdd__(dynamic Function() f) async {
  try { var v = f(); if (v is Future) v = await v; rdRes__.add({'ok': true, 'v': rdConv__(v)}); }
  catch (e) { rdRes__.add({'ok': false, 'err': e.toString()}); }
}
`;
  function harnessDart(ex, code, tests) {
    let body = '';
    if (ex.kind === 'fn') {
      const sig = parseSig(ex.sig);
      tests.forEach(([args]) => {
        body += `  await rdAdd__(() => ${ex.fn}(${args.map((v, i) => dartLit(v, sig.params[i][1])).join(', ')}));\n`;
      });
    } else {
      tests.forEach((c) => {
        body += `  await rdAdd__(() ${/\bawait\b/.test((c.p || '') + ' ' + c.e) ? 'async ' : ''}{\n${c.p ? '    ' + c.p.split('\n').join('\n    ') + '\n' : ''}    return ${c.e};\n  });\n`;
      });
    }
    const lines = code.split('\n');
    lines[0] = "import 'dart:convert' as rdcv__; " + lines[0];
    return lines.join('\n') + '\n' + DART_CONV + `Future<void> main() async {\n${body}  print('\\n${MARK}' + rdcv__.jsonEncode(rdRes__));\n}\n`;
  }

  // ----- Kotlin -----
  const KT_H = String.raw`
// ---- harnais RévisionDev ----
fun rdStr__(s: String): String {
    val sb = StringBuilder("\"")
    for (c in s) {
        when (c) {
            '"' -> sb.append("\\\"")
            '\\' -> sb.append("\\\\")
            '\n' -> sb.append("\\n")
            '\r' -> sb.append("\\r")
            '\t' -> sb.append("\\t")
            else -> if (c < ' ') sb.append(String.format("\\u%04x", c.code)) else sb.append(c)
        }
    }
    return sb.append('"').toString()
}
fun rdJson__(o: Any?): String = when (o) {
    null -> "null"
    is String -> rdStr__(o)
    is Char -> rdStr__(o.toString())
    is Boolean -> o.toString()
    is Double -> if (o.isNaN() || o.isInfinite()) "null" else o.toString()
    is Float -> if (o.isNaN() || o.isInfinite()) "null" else o.toString()
    is Number -> o.toString()
    is Map<*, *> -> o.entries.joinToString(",", "{", "}") { rdStr__(it.key.toString()) + ":" + rdJson__(it.value) }
    is Iterable<*> -> o.joinToString(",", "[", "]") { rdJson__(it) }
    is IntArray -> o.joinToString(",", "[", "]")
    is LongArray -> o.joinToString(",", "[", "]")
    is DoubleArray -> o.joinToString(",", "[", "]") { rdJson__(it) }
    is BooleanArray -> o.joinToString(",", "[", "]")
    is Array<*> -> o.joinToString(",", "[", "]") { rdJson__(it) }
    else -> rdStr__(o.toString())
}
fun rdRun__(f: () -> Any?) {
    try { println("\n@@R@@{\"ok\":true,\"v\":" + rdJson__(f()) + "}") }
    catch (t: Throwable) { println("\n@@R@@{\"ok\":false,\"err\":" + rdStr__(t.toString()) + "}") }
}
`;
  function harnessKotlin(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const body = tests.map(([args]) => `    rdRun__ { ${ex.fn}(${args.map((v, i) => ktLit(v, sig.params[i][1])).join(', ')}) }`).join('\n');
    return code + '\n' + KT_H + `fun main() {\n${body}\n}\n`;
  }

  // ----- C# (fichier séparé) -----
  function harnessCs(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const body = tests.map(([args]) => `        Run(() => Solution.${pascal(ex.fn)}(${args.map((v, i) => csLit(v, sig.params[i][1])).join(', ')}));`).join('\n');
    const h = String.raw`// ---- harnais RévisionDev ----
using System;
using System.Collections.Generic;
using System.Text.Json;
static class RdMain__
{
    static string Json(object v)
    {
        if (v is double d && (double.IsNaN(d) || double.IsInfinity(d))) return "null";
        return JsonSerializer.Serialize(v);
    }
    static void Run(Func<object> f)
    {
        try { var v = f(); Console.WriteLine("\n@@R@@{\"ok\":true,\"v\":" + Json(v) + "}"); }
        catch (Exception e) { Console.WriteLine("\n@@R@@{\"ok\":false,\"err\":" + JsonSerializer.Serialize(e.GetType().Name + ": " + e.Message) + "}"); }
    }
    static void Main()
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;
` + body + '\n    }\n}\n';
    return { code, files: { 'RdHarness.cs': h } };
  }

  // ----- Go (fichier séparé) -----
  function harnessGo(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const body = tests.map(([args]) => `\trdRun__(func() interface{} { return ${ex.fn}(${args.map((v, i) => goLit(v, sig.params[i][1])).join(', ')}) })`).join('\n');
    const h = String.raw`// ---- harnais RévisionDev ----
package main

import (
	"encoding/json"
	"fmt"
	"math"
	"reflect"
)

func rdNorm__(v reflect.Value) interface{} {
	switch v.Kind() {
	case reflect.Invalid:
		return nil
	case reflect.Interface, reflect.Ptr:
		if v.IsNil() {
			return nil
		}
		return rdNorm__(v.Elem())
	case reflect.Slice, reflect.Array:
		out := make([]interface{}, v.Len())
		for i := 0; i < v.Len(); i++ {
			out[i] = rdNorm__(v.Index(i))
		}
		return out
	case reflect.Map:
		out := map[string]interface{}{}
		for _, k := range v.MapKeys() {
			out[fmt.Sprint(k.Interface())] = rdNorm__(v.MapIndex(k))
		}
		return out
	case reflect.Float32, reflect.Float64:
		f := v.Float()
		if math.IsNaN(f) || math.IsInf(f, 0) {
			return nil
		}
		return f
	}
	return v.Interface()
}

func rdRun__(f func() interface{}) {
	defer func() {
		if r := recover(); r != nil {
			b, _ := json.Marshal(fmt.Sprint(r))
			fmt.Printf("\n@@R@@{\"ok\":false,\"err\":%s}\n", b)
		}
	}()
	v := f()
	b, err := json.Marshal(rdNorm__(reflect.ValueOf(v)))
	if err != nil {
		b = []byte("null")
	}
	fmt.Printf("\n@@R@@{\"ok\":true,\"v\":%s}\n", b)
}

func main() {
` + body + '\n}\n';
    return { code, files: { 'rd_harness.go': h } };
  }

  // ----- Rust -----
  const RS_H = String.raw`
// ---- harnais RévisionDev ----
trait RdJson__ { fn rd(&self) -> String; }
fn rd_str__(s: &str) -> String {
    let mut o = String::from("\"");
    for c in s.chars() {
        match c {
            '"' => o.push_str("\\\""),
            '\\' => o.push_str("\\\\"),
            '\n' => o.push_str("\\n"),
            '\r' => o.push_str("\\r"),
            '\t' => o.push_str("\\t"),
            c if (c as u32) < 32 => o.push_str(&format!("\\u{:04x}", c as u32)),
            c => o.push(c),
        }
    }
    o.push('"');
    o
}
impl RdJson__ for i32 { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for i64 { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for u32 { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for u64 { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for usize { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for f64 { fn rd(&self) -> String { if self.is_finite() { format!("{:?}", self) } else { "null".to_string() } } }
impl RdJson__ for bool { fn rd(&self) -> String { self.to_string() } }
impl RdJson__ for char { fn rd(&self) -> String { rd_str__(&self.to_string()) } }
impl RdJson__ for String { fn rd(&self) -> String { rd_str__(self) } }
impl RdJson__ for &str { fn rd(&self) -> String { rd_str__(self) } }
impl<T: RdJson__> RdJson__ for Vec<T> { fn rd(&self) -> String { format!("[{}]", self.iter().map(|x| x.rd()).collect::<Vec<_>>().join(",")) } }
impl<T: RdJson__> RdJson__ for Option<T> { fn rd(&self) -> String { match self { Some(x) => x.rd(), None => "null".to_string() } } }
impl<V: RdJson__> RdJson__ for std::collections::HashMap<String, V> {
    fn rd(&self) -> String { format!("{{{}}}", self.iter().map(|(k, v)| format!("{}:{}", rd_str__(k), v.rd())).collect::<Vec<_>>().join(",")) }
}
impl<V: RdJson__> RdJson__ for std::collections::BTreeMap<String, V> {
    fn rd(&self) -> String { format!("{{{}}}", self.iter().map(|(k, v)| format!("{}:{}", rd_str__(k), v.rd())).collect::<Vec<_>>().join(",")) }
}
fn rd_run__<T: RdJson__, F: FnOnce() -> T>(f: F) {
    match std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)) {
        Ok(v) => println!("\n@@R@@{{\"ok\":true,\"v\":{}}}", v.rd()),
        Err(e) => {
            let m = if let Some(s) = e.downcast_ref::<&str>() { s.to_string() } else if let Some(s) = e.downcast_ref::<String>() { s.clone() } else { "panic".to_string() };
            println!("\n@@R@@{{\"ok\":false,\"err\":{}}}", rd_str__(&format!("panic : {}", m)));
        }
    }
}
`;
  function harnessRust(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const name = snake(ex.fn);
    const body = tests.map(([args]) => `    rd_run__(|| ${name}(${args.map((v, i) => rsLit(v, sig.params[i][1])).join(', ')}));`).join('\n');
    const lines = code.split('\n');
    lines[0] = '#![allow(unused)] ' + lines[0];
    return lines.join('\n') + '\n' + RS_H + `fn main() {\n    std::panic::set_hook(Box::new(|_| {}));\n${body}\n}\n`;
  }

  // ----- C++ -----
  const CPP_H = String.raw`
// ---- harnais RévisionDev ----
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
#include <map>
#include <unordered_map>
#include <cmath>
#include <exception>
#include <cstdio>
static std::string rd_j(const std::string& s) {
    std::string o = "\"";
    for (unsigned char c : s) {
        if (c == '"') o += "\\\""; else if (c == '\\') o += "\\\\"; else if (c == '\n') o += "\\n";
        else if (c == '\r') o += "\\r"; else if (c == '\t') o += "\\t";
        else if (c < 32) { char b[8]; std::snprintf(b, sizeof b, "\\u%04x", c); o += b; } else o += (char)c;
    }
    return o + "\"";
}
static std::string rd_j(const char* s) { return s ? rd_j(std::string(s)) : "null"; }
static std::string rd_j(char c) { return rd_j(std::string(1, c)); }
static std::string rd_j(bool b) { return b ? "true" : "false"; }
static std::string rd_j(int v) { return std::to_string(v); }
static std::string rd_j(long v) { return std::to_string(v); }
static std::string rd_j(long long v) { return std::to_string(v); }
static std::string rd_j(unsigned v) { return std::to_string(v); }
static std::string rd_j(unsigned long v) { return std::to_string(v); }
static std::string rd_j(unsigned long long v) { return std::to_string(v); }
static std::string rd_j(double d) { if (!std::isfinite(d)) return "null"; std::ostringstream o; o.precision(15); o << d; return o.str(); }
static std::string rd_j(const std::vector<bool>& v) { std::string s = "["; for (size_t i = 0; i < v.size(); i++) { if (i) s += ","; s += v[i] ? "true" : "false"; } return s + "]"; }
template <class T> std::string rd_j(const std::vector<T>& v);
template <class K, class V> std::string rd_j(const std::map<K, V>& m);
template <class K, class V> std::string rd_j(const std::unordered_map<K, V>& m);
template <class T> std::string rd_j(const std::vector<T>& v) { std::string s = "["; bool f = true; for (const auto& x : v) { if (!f) s += ","; f = false; s += rd_j(x); } return s + "]"; }
template <class K, class V> std::string rd_j(const std::map<K, V>& m) { std::string s = "{"; bool f = true; for (const auto& kv : m) { if (!f) s += ","; f = false; s += rd_j(std::string(kv.first)) + ":" + rd_j(kv.second); } return s + "}"; }
template <class K, class V> std::string rd_j(const std::unordered_map<K, V>& m) { std::string s = "{"; bool f = true; for (const auto& kv : m) { if (!f) s += ","; f = false; s += rd_j(std::string(kv.first)) + ":" + rd_j(kv.second); } return s + "}"; }
static void rd_ok(const std::string& v) { std::cout << "\n@@R@@{\"ok\":true,\"v\":" << v << "}" << std::endl; }
static void rd_ko(const std::string& e) { std::cout << "\n@@R@@{\"ok\":false,\"err\":" << rd_j(e) << "}" << std::endl; }
`;
  function harnessCpp(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const name = snake(ex.fn);
    const body = tests.map(([args]) => `    try { rd_ok(rd_j(${name}(${args.map((v, i) => cppLit(v, sig.params[i][1])).join(', ')}))); } catch (const std::exception& e) { rd_ko(std::string("exception : ") + e.what()); } catch (...) { rd_ko("exception"); }`).join('\n');
    return code + '\n' + CPP_H + `int main() {\n${body}\n    return 0;\n}\n`;
  }

  // ----- C -----
  const C_H = String.raw`
// ---- harnais RévisionDev ----
#include <stdio.h>
#include <stdbool.h>
static void rd_s(const char* s) {
    if (!s) { fputs("null", stdout); return; }
    putchar('"');
    for (const unsigned char* p = (const unsigned char*)s; *p; p++) {
        if (*p == '"' || *p == '\\') { putchar('\\'); putchar(*p); }
        else if (*p == '\n') fputs("\\n", stdout);
        else if (*p == '\r') fputs("\\r", stdout);
        else if (*p == '\t') fputs("\\t", stdout);
        else if (*p < 32) printf("\\u%04x", *p);
        else putchar(*p);
    }
    putchar('"');
}
static void rd_d(double d) { if (d != d || d > 1e308 || d < -1e308) fputs("null", stdout); else printf("%.15g", d); }
static void rd_b(bool b) { fputs(b ? "true" : "false", stdout); }
static void rd_begin(void) { fputs("\n@@R@@{\"ok\":true,\"v\":", stdout); }
static void rd_end(void) { fputs("}\n", stdout); fflush(stdout); }
`;
  function cArg(v, t, k, pre) {
    // renvoie la liste des arguments C et ajoute les déclarations nécessaires dans pre
    const a = 'a' + k;
    switch (t) {
      case 'int': return [String(v)];
      case 'long': return [v + 'LL'];
      case 'float': return [numF(v)];
      case 'bool': return [v ? 'true' : 'false'];
      case 'str': return [cStr(v)];
      case 'int[]': pre.push(`int ${a}[] = {${v.length ? v.join(', ') : '0'}};`); return [a, String(v.length)];
      case 'float[]': pre.push(`double ${a}[] = {${v.length ? v.map(numF).join(', ') : '0'}};`); return [a, String(v.length)];
      case 'bool[]': pre.push(`bool ${a}[] = {${v.length ? v.join(', ') : 'false'}};`); return [a, String(v.length)];
      case 'str[]': pre.push(`const char* ${a}[] = {${v.length ? v.map(cStr).join(', ') : 'NULL'}};`); return [a, String(v.length)];
      case 'int[][]': {
        v.forEach((r, i) => pre.push(`int ${a}_${i}[] = {${r.length ? r.join(', ') : '0'}};`));
        pre.push(`int* ${a}[] = {${v.length ? v.map((_, i) => `${a}_${i}`).join(', ') : 'NULL'}};`);
        pre.push(`int ${a}_c[] = {${v.length ? v.map((r) => r.length).join(', ') : '0'}};`);
        return [a, String(v.length), a + '_c'];
      }
    }
    throw new Error('type C non pris en charge : ' + t);
  }
  function cPrint(ret) {
    switch (ret) {
      case 'int': return 'printf("%d", r);';
      case 'long': return 'printf("%lld", r);';
      case 'float': return 'rd_d(r);';
      case 'bool': return 'rd_b(r);';
      case 'str': return 'rd_s(r);';
      case 'int[]': return 'putchar(\'[\'); for (int i = 0; i < rn; i++) { if (i) putchar(\',\'); printf("%d", r[i]); } putchar(\']\');';
      case 'float[]': return 'putchar(\'[\'); for (int i = 0; i < rn; i++) { if (i) putchar(\',\'); rd_d(r[i]); } putchar(\']\');';
      case 'bool[]': return 'putchar(\'[\'); for (int i = 0; i < rn; i++) { if (i) putchar(\',\'); rd_b(r[i]); } putchar(\']\');';
      case 'str[]': return 'putchar(\'[\'); for (int i = 0; i < rn; i++) { if (i) putchar(\',\'); rd_s(r[i]); } putchar(\']\');';
      case 'int[][]': return 'putchar(\'[\'); for (int i = 0; i < rn; i++) { if (i) putchar(\',\'); putchar(\'[\'); for (int j = 0; j < rc[i]; j++) { if (j) putchar(\',\'); printf("%d", r[i][j]); } putchar(\']\'); } putchar(\']\');';
    }
    return '';
  }
  function harnessC(ex, code, tests) {
    const sig = parseSig(ex.sig);
    const name = snake(ex.fn);
    const blocks = tests.map(([args]) => {
      const pre = [];
      const cargs = [];
      args.forEach((v, i) => cargs.push(...cArg(v, sig.params[i][1], i, pre)));
      let call;
      if (sig.ret === 'int[][]') { pre.push('int rn = 0; int* rc = NULL;'); call = `${C_RET[sig.ret]} r = ${name}(${cargs.concat(['&rn', '&rc']).join(', ')});`; }
      else if (/\[\]$/.test(sig.ret)) { pre.push('int rn = 0;'); call = `${C_RET[sig.ret]} r = ${name}(${cargs.concat(['&rn']).join(', ')});`; }
      else call = `${C_RET[sig.ret]} r = ${name}(${cargs.join(', ')});`;
      return `    {\n        ${pre.join('\n        ')}${pre.length ? '\n        ' : ''}${call}\n        rd_begin(); ${cPrint(sig.ret)} rd_end();\n    }`;
    });
    return code + '\n' + C_H + `int main(void) {\n    setvbuf(stdout, NULL, _IOFBF, 1 << 16);\n${blocks.join('\n')}\n    return 0;\n}\n`;
  }

  // Construit le programme à exécuter. Renvoie une chaîne, ou {code, files} pour les langages multi-fichiers.
  function build(ex, lang, code, which, env) {
    const tests = pick(ex, which);
    switch (lang) {
      case 'python': return harnessPython(ex, code, tests, env && env.pyver);
      case 'java': return harnessJava(ex, code, tests);
      case 'dart': return harnessDart(ex, code, tests);
      case 'kotlin': return harnessKotlin(ex, code, tests);
      case 'csharp': return harnessCs(ex, code, tests);
      case 'go': return harnessGo(ex, code, tests);
      case 'rust': return harnessRust(ex, code, tests);
      case 'cpp': return harnessCpp(ex, code, tests);
      case 'c': return harnessC(ex, code, tests);
    }
    return harnessJS(ex, code, tests, lang);
  }

  // ---------- résultats ----------
  function parseOutput(stdout) {
    const i = stdout.lastIndexOf(MARK);
    if (i >= 0) {
      const nl = stdout.indexOf('\n', i);
      const json = stdout.slice(i + MARK.length, nl < 0 ? undefined : nl).trim();
      let results = null;
      try { results = JSON.parse(json); } catch (e) { results = null; }
      return { results, stdout: stdout.slice(0, i).replace(/\n$/, '') };
    }
    if (stdout.includes(RMARK)) {
      const results = [];
      const keep = [];
      stdout.split('\n').forEach((l) => {
        const k = l.indexOf(RMARK);
        if (k < 0) { keep.push(l); return; }
        if (k > 0) keep.push(l.slice(0, k));
        try { results.push(JSON.parse(l.slice(k + RMARK.length))); } catch (e) { results.push({ ok: false, err: 'résultat illisible' }); }
      });
      return { results, stdout: keep.join('\n').replace(/\n{2,}/g, '\n').trim() };
    }
    return { results: null, stdout };
  }

  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    if (typeof v === 'number') return String(Math.round(v * 1e6) / 1e6);
    return JSON.stringify(v);
  }
  function deepEq(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => deepEq(x, b[i]));
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      const ka = Object.keys(a), kb = Object.keys(b);
      return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k]));
    }
    return a === b;
  }
  function equal(got, exp, unordered) {
    if (unordered && Array.isArray(got) && Array.isArray(exp)) {
      const g = got.map(canon).sort(), e = exp.map(canon).sort();
      return g.length === e.length && g.every((x, i) => x === e[i]);
    }
    return deepEq(got, exp);
  }

  function grade(ex, which, results) {
    const tests = pick(ex, which);
    return tests.map((t, i) => {
      const exp = ex.kind === 'fn' ? t[1] : t.x;
      const r = results && results[i];
      if (!r) return { pass: false, exp, err: 'Aucun résultat (le programme s\'est arrêté avant ce test)' };
      if (!r.ok) return { pass: false, exp, err: r.err };
      return { pass: equal(r.v, exp, ex.unordered), exp, got: r.v };
    });
  }
  // sortie d'un exercice « io » : on ignore les espaces en fin de ligne et les lignes vides finales
  const normOut = (s) => String(s || '').replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

  window.Harness = { LANGS, parseSig, starter, solution, build, parseOutput, grade, pick, snake, fnName, MARK, langKey, T, supports, header, normOut, pascal };
})();
