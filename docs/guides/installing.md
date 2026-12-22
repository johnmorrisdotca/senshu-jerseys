---
title: Server, TypeScript, React and Vue
section: how-to
order: 16
description: Draw on a server, use the types, and put a jersey in React or Vue.
---

## On a server

```js
import { writeFileSync } from "node:fs";
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

writeFileSync(new URL("./shirt.svg", import.meta.url), renderJersey({ cut: "basketball", colors: ["#1f3a8a", "#f4f0e4"], number: 23, view: "back" }));
```

## In TypeScript

```ts
import { renderJersey, type JerseyOptions } from "@johnmorrisdotca/senshu-jerseys";

// The options are typed, so an editor lists every cut, pattern and collar; a value that is not allowed is a type error.
const options: JerseyOptions = { cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], number: 9 };
console.log(renderJersey(options).startsWith("<svg")); // true
```

## In React and Vue

```tsx
// React: import the element in an effect, so that a server render never reaches it.
import { useEffect } from "react";

export const Shirt = () => {
  useEffect(() => void import("@johnmorrisdotca/senshu-jerseys/define"), []);
  return <senshu-jersey cut="hockey" colors="#af1e2d,#ffffff,#192168" number={9} />;
};
```

```vue
<!-- Vue: the same, once the component is mounted. -->
<script setup>
import { onMounted } from "vue";
onMounted(() => import("@johnmorrisdotca/senshu-jerseys/define"));
</script>
<template><senshu-jersey cut="hockey" colors="#af1e2d,#ffffff,#192168" number="9"></senshu-jersey></template>
```
