# story2test

An AI-powered tool that converts user stories into structured test cases instantly.

Built with React + Claude API. Supports Gherkin (Given/When/Then), plain text, and table formats with configurable coverage focus.

## Features

- **Gherkin format** — Ready-to-use BDD scenarios with @tags
- **Plain test cases** — TC ID, preconditions, steps, expected results
- **Table format** — Action / Input / Expected / Priority columns
- **Coverage modes** — Happy path, edge cases, negative scenarios, full coverage

## Stack

- React 18 + Vite
- Anthropic Claude API (`claude-sonnet-4-20250514`)

## Getting Started

```bash
npm install
npm run dev
```

The app calls the Anthropic API directly from the browser. You'll need to handle API key injection based on your deployment setup.

## Background

Built as part of an exploration into AI-assisted QA workflows — combining LLM tool use with practical test engineering to reduce manual effort in test case authoring.
