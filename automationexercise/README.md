# Rides Planning API Performance Tests

This directory contains k6 performance tests for the rides planning API endpoint.

## Files

- `01-get-products-smoke.js` - Original smoke test (1 VU, 10s)
- `rides-planning-performance.js` - Comprehensive performance test with multiple scenarios

## Test Scenarios

The `rides-planning-performance.js` script includes three different performance test scenarios:

### 1. Load Test
- **Purpose**: Test normal expected load
- **Pattern**: Ramp from 1 → 20 VUs over 1m, hold 2m, ramp down 30s
- **Total Duration**: ~3.5 minutes
- **Use Case**: Verify system handles expected peak load

### 2. Stress Test
- **Purpose**: Find breaking point
- **Pattern**: Ramp from 1 → 100 VUs over 2m, hold 1m
- **Total Duration**: ~3.5 minutes
- **Use Case**: Determine maximum capacity

### 3. Soak Test
- **Purpose**: Test for memory leaks and stability
- **Pattern**: Keep 5 VUs steady for 30m
- **Total Duration**: 30 minutes
- **Use Case**: Long-term stability testing

## How to Run

### 1. Select Test Scenario
Edit `rides-planning-performance.js` and uncomment the scenario you want to run:

```javascript
// For Load Test (currently active)
export const options = {
  scenarios: {
    load_test: { /* ... */ },
  },
  thresholds: THRESHOLDS,
};

// For Stress Test - comment out load_test and uncomment this:
// export const options = {
//   scenarios: {
//     stress_test: { /* ... */ },
//   },
//   thresholds: THRESHOLDS,
// };

// For Soak Test - comment out load_test and uncomment this:
// export const options = {
//   scenarios: {
//     soak_test: { /* ... */ },
//   },
//   thresholds: THRESHOLDS,
// };
```

### 2. Set Environment Variables

```bash
# Required
export BASE_URL="https://api.dev.mobiodispatch.com"
export AUTH_TOKEN="your-jwt-token-here"

# Optional (have defaults)
export PAGE="1"
export LIMIT="10"
export SEARCH=""
export THINK="1"
```

### 3. Run the Test

```bash
# Run with environment variables
k6 run -e BASE_URL="https://api.dev.mobiodispatch.com" -e AUTH_TOKEN="your-token" rides-planning-performance.js

# Or set environment variables first
export BASE_URL="https://api.dev.mobiodispatch.com"
export AUTH_TOKEN="your-jwt-token-here"
k6 run rides-planning-performance.js
```

## Performance Thresholds

The tests include the following performance thresholds:
- **95th percentile response time**: < 800ms
- **Failure rate**: < 1%
- **Check success rate**: > 99%

## Results

Test results are automatically saved to the `results/` directory:
- **JSON**: Detailed metrics and data
- **HTML**: Visual report with charts and graphs
- **Console**: Summary output

Example output files:
- `results/rides-planning-2024-01-15T10-30-45-123Z.json`
- `results/rides-planning-2024-01-15T10-30-45-123Z.html`

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `https://api.dev.mobiodispatch.com` | API base URL |
| `AUTH_TOKEN` | `''` | JWT authentication token |
| `PAGE` | `'1'` | Page number for pagination |
| `LIMIT` | `'10'` | Number of items per page |
| `SEARCH` | `''` | Search text filter |
| `THINK` | `'1'` | Think time between requests (seconds) |

## Tips

1. **Start with Load Test**: Begin with the load test to establish baseline performance
2. **Monitor Resources**: Watch CPU, memory, and network during stress tests
3. **Check Logs**: Monitor application logs for errors during high load
4. **Gradual Increase**: Don't jump directly to 100 VUs - ramp up gradually
5. **Environment**: Run tests against a staging environment, not production
