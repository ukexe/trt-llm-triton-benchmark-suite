# Codebase Analysis Report

Generated: July 1, 2026

## Executive Summary

This repository is a Python-based, config-driven LLM inference benchmarking and cost-analysis suite. It is designed to compare TensorRT-LLM behind Triton, vLLM, LMDeploy/TurboMind, and Hugging Face TGI under the same workload, then translate latency and throughput results into cost-per-token metrics.

The strongest implemented path today is the local benchmark harness plus cost model. The live GPU serving path is mostly scaffolded: Docker/Kubernetes manifests, Triton model config, and model conversion scripts are present, but real Triton + TensorRT-LLM execution still requires built engines, a complete text ensemble, matching external toolchains, and endpoint/config fixes.

Local verification: `python -m pytest` passed with `11 passed`.

## Repository Identity

- Project: Production-grade Triton + TensorRT-LLM benchmark and inference optimization suite.
- Primary language: Python 3.10+.
- Runtime dependencies: `httpx`, `PyYAML`.
- Dev dependencies: `pytest`, `ruff`.
- Package scripts: `llm-bench`, `llm-cost`.
- Core purpose: benchmark LLM serving backends and compute cost per million tokens.

## Main Architecture

The implemented flow is:

1. YAML experiment configs define backend, model, workload, and load shape.
2. The async benchmark controller loads one or more experiments.
3. A uniform backend abstraction streams generated text chunks from each serving runtime.
4. Per-request measurements capture TTFT, latency, output chunks, success, and errors.
5. A GPU sampler records `nvidia-smi` utilization, memory, and power when available.
6. The aggregator writes `results.jsonl`, `summary.json`, `summary_ledger.csv`, and `metrics.prom`.
7. The cost model converts benchmark output plus GPU hourly pricing into business metrics.

## Important Files

- `README.md`: high-level project positioning, quickstart, and status.
- `blueprint.md`: full architecture/product blueprint.
- `benchmarks/runner/config.py`: dataclass config schema and YAML expansion.
- `benchmarks/runner/client.py`: benchmark CLI, warmup, closed-loop load generation.
- `benchmarks/runner/backends.py`: streaming backend clients.
- `benchmarks/runner/result_aggregator.py`: percentiles, TPS/RPS, TTFT, ITL, JSON/CSV/Prometheus output.
- `benchmarks/runner/metrics_collector.py`: GPU sampling via `nvidia-smi`.
- `benchmarks/runner/run_comparison.py`: cross-backend comparison runner.
- `cost/cost_analysis.py`: GPU-hour to cost-per-token calculations.
- `cost/gpu_pricing.yaml`: provider GPU pricing snapshot.
- `infra/docker-compose.yml`: profile-based local serving and monitoring stack.
- `infra/k8s/*.yaml`: Kubernetes deployment templates.
- `models/convert/*.py`: dry-run wrappers for TensorRT-LLM, INT8, INT4 AWQ, and ONNX conversion.
- `models/triton_model_repo/llama3-8b-trt/config.pbtxt`: Triton TensorRT-LLM model template.

## Implemented Components

### Benchmark Harness

The benchmark harness is the most complete part of the repo. It supports:

- Single experiment configs.
- Flat blueprint-style configs.
- Cartesian sweeps.
- Explicit experiment lists.
- Backend fan-out comparisons.
- CLI overrides for backend, URL, model, concurrency, request count, and duration.
- Mock backend mode for CPU-only smoke testing.

The concurrency model is closed-loop: each worker keeps one request in flight until the run stops. This is appropriate for LLM serving benchmarks because it measures behavior at a fixed in-flight request count rather than generating unbounded queue growth.

### Backend Clients

`benchmarks/runner/backends.py` supports:

- `openai-chat`: `POST /v1/chat/completions`.
- `openai-completions`: `POST /v1/completions`.
- `triton-generate`: `POST /v2/models/<model>/generate_stream`.
- `mock`: in-process simulated streaming.

The backend abstraction is simple and useful: every backend yields streamed text chunks through the same async interface.

### Metrics And Aggregation

The aggregator computes:

- End-to-end latency p50/p95/p99.
- TTFT p50/p95/p99.
- Mean inter-token latency.
- Output tokens per second.
- Total tokens per second.
- Requests per second.
- Success/error counts.
- Error rate.
- Optional GPU utilization, memory, and power summary.

One important limitation: output tokens are currently counted as streamed chunks, not by a shared tokenizer. The docs correctly disclose this.

### Cost Model

The cost model computes:

- GPU-hours.
- Spend in USD.
- Cost per million output tokens.
- Cost per million total tokens.
- Cost per request.
- Cost per 1k requests.

The main formula is:

```text
cost_per_M_tokens = (gpu_hours * price_per_gpu_hour) * 1_000_000 / tokens
```

Pricing data is a snapshot and should be refreshed before real business use.

## Experiment Configs

- `single_gpu_baseline.yaml`: vLLM FP16 baseline.
- `concurrency_sweep.yaml`: tests concurrency levels `1`, `4`, `16`, and `64`.
- `multi_precision_sweep.yaml`: compares FP16, FP8, INT8, and INT4 variants.
- `backend_comparison.yaml`: compares vLLM, Triton+TRT-LLM, LMDeploy, and TGI.
- `smoke_vllm.yaml`: simple vLLM smoke target.
- `smoke_triton_trtllm.yaml`: Triton smoke target, but depends on missing ensemble/model assets.

## Infrastructure

The Docker Compose file defines services for:

- Triton + TensorRT-LLM.
- vLLM.
- TGI.
- LMDeploy.
- DCGM exporter.
- Prometheus.
- Grafana.

The Kubernetes manifests provide basic deployment templates for the same ecosystem. They are useful scaffolding but not production-ready yet. They lack items such as namespaces, health probes, autoscaling, network policies, resource requests, full storage provisioning, and DCGM exporter wiring.

## Model Conversion

The conversion scripts are documented command wrappers. By default, they print commands and do not execute them unless `--run` is passed.

Covered flows:

- Hugging Face checkpoint to TensorRT-LLM engine.
- INT8 SmoothQuant.
- INT4 AWQ.
- ONNX export.

These scripts require external tools such as TensorRT-LLM, `trtllm-build`, ModelOpt/quantization scripts, Optimum, and ONNX Runtime GenAI tooling. They are not currently tested.

## Test Coverage

Current tests cover:

- Config loading and sweep expansion.
- Invalid backend rejection.
- Percentile interpolation.
- Summary aggregation.
- ITL calculation.
- JSONL and CSV output.
- Cost math.
- GPU pricing lookup.

Current gaps:

- Flat config schema normalization.
- Backend alias behavior.
- Backend fan-out expansion.
- Explicit experiment-list defaults.
- HTTP backend construction.
- SSE parsing.
- `run_request` error paths.
- Closed-loop concurrency behavior.
- Prometheus textfile output.
- Comparison output.
- Conversion wrapper command correctness.
- Infra manifest validation.

## Key Risks And Mismatches

### Triton Endpoint Mismatch

Several configs point Triton at `http://localhost:8001`, but Docker Compose labels port `8001` as gRPC. The current Python Triton client sends HTTP requests to `/v2/models/<model>/generate_stream`, so it should use Triton's HTTP port, normally `8000`.

### Missing Triton Text Ensemble

The Triton model repository only contains the core tokenized TensorRT-LLM `config.pbtxt` and an empty version folder. The configs and docs refer to an `ensemble` model for text input/output, but preprocessing, postprocessing, tokenizer files, ensemble config, and actual engine files are not present.

### Triton Alias API Style Issue

`BackendConfig.api_style` defaults to `openai-chat`. Backend aliases like `triton_trtllm` canonicalize to `triton`, but may not automatically switch to `triton-generate` unless the config or CLI override forces auto/default behavior.

### Observability Is Partial

The benchmark writes `metrics.prom`, and the infra stack includes Prometheus/Grafana, but Prometheus is not currently wired to ingest those benchmark textfiles through node exporter or Pushgateway.

### Infrastructure Is Template-Grade

Many images are `latest` or marked `pin me`. The Docker `all` profile can have port conflicts, and Kubernetes assets need production hardening before deployment.

### Notebook Schema Drift

The cost notebook appears to expect a pricing schema that does not match the current flat `pricing:` list in `cost/gpu_pricing.yaml`.

## Recommended Next Steps

1. Fix Triton configs to use the HTTP port and ensure `triton_trtllm` resolves to `triton-generate`.
2. Add tests for backend aliases and API style selection.
3. Add a runnable Triton text ensemble skeleton with preprocessing, postprocessing, tokenizer contract, and engine placement docs.
4. Add tests for flat configs, backend fan-out, explicit experiment defaults, SSE parsing, and comparison output.
5. Wire `metrics.prom` into Prometheus via node exporter textfile collector or Pushgateway.
6. Pin Docker images and resolve port conflicts in the `all` profile.
7. Harden Kubernetes manifests with probes, namespace, resource requests, PV guidance, and DCGM exporter.
8. Add shared tokenizer-based token counting for publication-grade metrics.
9. Validate conversion wrappers with command-generation tests.
10. Refresh GPU pricing data before presenting real cost comparisons.

## Bottom Line

This is a coherent and useful LLM inference benchmarking scaffold. The local Python benchmark, aggregation, and cost-model layers are clean and tested. The repository is not yet a fully turn-key production Triton + TensorRT-LLM system, but it has a solid foundation and clear next steps to become one.
