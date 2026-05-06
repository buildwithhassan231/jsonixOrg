"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { jsonToYAML, yamlToJSON } from "@/lib/yaml-utils";
import { getSampleJSON } from "@/lib/json-utils";

const SAMPLE_YAML = `name: Jsonix
version: 1.0.0
description: "Developer Tools. No Signup. No Limits."
features:
  - formatter
  - validator
  - minifier
  - diff
  - converter
author:
  name: Developer
  email: dev@example.com
stats:
  users: 50000
  uptime: 99.99
  isOpenSource: true
  license: null
tags:
  - json
  - tools
  - developer`;

/**
 * JSON to YAML converter
 */
export function JsonToYamlTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const debounceRef = useRef(null);

  const processInput = useCallback((value) => {
    if (!value.trim()) {
      setOutput("");
      setIsValid(null);
      setErrorMsg("");
      return;
    }
    const { result, error } = jsonToYAML(value);
    if (error) {
      setOutput("");
      setIsValid(false);
      setErrorMsg(error);
    } else {
      setOutput(result);
      setIsValid(true);
      setErrorMsg("");
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => processInput(input), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, processInput]);

  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput("");
        setOutput("");
        setIsValid(null);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        <div className="flex flex-col flex-1 md:hidden overflow-hidden">
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <InputToolbar
              label="JSON INPUT"
              onPaste={(text) => setInput(text)}
              onUpload={(text) => setInput(text)}
              onSample={() => setInput(getSampleJSON())}
              onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
            />
            <EditorPanel value={input} onChange={setInput} language="json" />
            <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
          </div>
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <OutputToolbar value={output} filename="output.yaml" isValid={isValid} isEmpty={!output} />
            <EditorPanel value={output} language="yaml" readOnly />
            <StatusBar value={output} />
          </div>
        </div>

        <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <SplitPane
            left={
              <div className="flex flex-col h-full overflow-hidden">
                <InputToolbar
                  label="JSON INPUT"
                  onPaste={(text) => setInput(text)}
                  onUpload={(text) => setInput(text)}
                  onSample={() => setInput(getSampleJSON())}
                  onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
                />
                <EditorPanel value={input} onChange={setInput} language="json" placeholder="Paste JSON to convert to YAML..." />
                <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
              </div>
            }
            right={
              <div className="flex flex-col h-full overflow-hidden">
                <OutputToolbar value={output} filename="output.yaml" isValid={isValid} isEmpty={!output} />
                <EditorPanel value={output} language="yaml" readOnly placeholder="YAML output will appear here..." />
                <StatusBar value={output} />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}

/**
 * YAML to JSON converter
 */
export function YamlToJsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const debounceRef = useRef(null);

  const processInput = useCallback((value) => {
    if (!value.trim()) {
      setOutput("");
      setIsValid(null);
      setErrorMsg("");
      return;
    }
    const { result, error } = yamlToJSON(value);
    if (error) {
      setOutput("");
      setIsValid(false);
      setErrorMsg(error);
    } else {
      setOutput(result);
      setIsValid(true);
      setErrorMsg("");
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => processInput(input), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, processInput]);

  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput("");
        setOutput("");
        setIsValid(null);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        <div className="flex flex-col flex-1 md:hidden overflow-hidden">
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <InputToolbar
              label="YAML INPUT"
              onPaste={(text) => setInput(text)}
              onUpload={(text) => setInput(text)}
              onSample={() => setInput(SAMPLE_YAML)}
              onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
            />
            <EditorPanel value={input} onChange={setInput} language="yaml" />
            <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
          </div>
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <OutputToolbar value={output} filename="output.json" isValid={isValid} isEmpty={!output} />
            <EditorPanel value={output} language="json" readOnly />
            <StatusBar value={output} isValid={isValid} />
          </div>
        </div>

        <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <SplitPane
            left={
              <div className="flex flex-col h-full overflow-hidden">
                <InputToolbar
                  label="YAML INPUT"
                  onPaste={(text) => setInput(text)}
                  onUpload={(text) => setInput(text)}
                  onSample={() => setInput(SAMPLE_YAML)}
                  onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
                />
                <EditorPanel value={input} onChange={setInput} language="yaml" placeholder="Paste YAML to convert to JSON..." />
                <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
              </div>
            }
            right={
              <div className="flex flex-col h-full overflow-hidden">
                <OutputToolbar value={output} filename="output.json" isValid={isValid} isEmpty={!output} />
                <EditorPanel value={output} language="json" readOnly isValid={isValid} placeholder="JSON output will appear here..." />
                <StatusBar value={output} isValid={isValid} />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
