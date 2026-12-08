### Introduction

The **logistic map** is a classic discrete-time dynamical system introduced in ecology to model population growth under limited resources. Despite its simple quadratic form, it exhibits remarkably rich dynamics ranging from steady equilibrium to period-doubling bifurcations and deterministic chaos.

The recurrence relation defining the logistic map is:

$$x_{n+1} = r \, x_n \, (1 - x_n)$$

where:
- $x_n \in [0, 1]$ represents the normalized population (or state) at iteration $n$,
- $r \in [0, 4]$ is the dimensionless growth (control) parameter,
- $x_0 \in (0, 1)$ is the initial condition.

Keeping $0 \le r \le 4$ guarantees that if $x_0 \in [0, 1]$, then $x_n \in [0, 1]$ for all future iterations $n \ge 0$.

---

### Fixed Points and Stability

A **fixed point** (equilibrium) $x^*$ satisfies $f(x^*) = x^*$, where $f(x) = r x (1 - x)$:

$$r x^* (1 - x^*) = x^* \implies x^* \big(r - 1 - r x^*\big) = 0$$

This yields two fixed points:
1. $x_1^* = 0$ (extinction equilibrium, valid for all $r \ge 0$)
2. $x_2^* = \dfrac{r - 1}{r}$ (non-zero equilibrium, physically meaningful in $[0, 1]$ for $r > 1$)

By linear stability analysis, a fixed point $x^*$ is **locally stable** if the magnitude of the derivative (multiplier) satisfies $|f'(x^*)| < 1$, where:

$$f'(x) = r (1 - 2x)$$

- For $x_1^* = 0$: $f'(0) = r$, so $x_1^* = 0$ is stable when $0 \le r < 1$.
- For $x_2^* = \dfrac{r - 1}{r}$: $f'(x_2^*) = 2 - r$, so $x_2^* = \dfrac{r - 1}{r}$ is stable when $|2 - r| < 1$, i.e., $1 < r < 3$.

---

### Dynamical Regimes and Bifurcation

As the control parameter $r$ increases from $0$ to $4$, the long-term behaviour of the logistic map undergoes qualitative changes called **bifurcations**:

| Parameter Range ($r$) | Long-Term Dynamical Behaviour | Stability / Notes |
| :--- | :--- | :--- |
| $0 \le r \le 1$ | Decay to zero ($x_n \to 0$) | Fixed point $x^* = 0$ is stable |
| $1 < r < 3$ | Convergence to a single non-zero value | Fixed point $x^* = (r-1)/r$ is stable |
| $3 < r < 1 + \sqrt{6} \approx 3.4495$ | Period-2 cycle (oscillation between 2 values) | First period-doubling bifurcation at $r = 3$ |
| $3.4495 < r < 3.5441$ | Period-4 cycle | Second period-doubling bifurcation |
| $3.5441 < r \lesssim 3.5699$ | Period-8, 16, 32, $\dots$ cascade | Ratios of bifurcation intervals approach Feigenbaum constant $\delta \approx 4.6692$ |
| $3.5699 \lesssim r \le 4$ | Chaotic behaviour interspersed with periodic windows | Sensitive dependence on $x_0$; period-3 window appears near $r \approx 3.8284$ |

### Chaos and Sensitive Dependence

Beyond the accumulation point $r_\infty \approx 3.5699457$, trajectories generally do not settle to a fixed point or finite cycle. Two nearby initial conditions $x_0$ and $x_0 + \epsilon$ diverge exponentially over iterations—a hallmark of **deterministic chaos**, even though the governing equation $x_{n+1} = r x_n (1 - x_n)$ contains no randomness.
