// Fades a page's modules in and out one after another as visitors move between pages
import { ParentComponent, createContext, useContext } from "solid-js";
import { cx } from "cva";
import { createModuleTransition } from "./createModuleTransition";

const transitionClass =
  "transition-[opacity,translate] duration-(--module-transition-fade) ease-in-out motion-reduce:transition-none";

const hiddenStartClass = "starting:-translate-y-3 starting:opacity-0";

export const moduleArrivalClass = cx(transitionClass, hiddenStartClass);

const ModuleTransitionContext =
  createContext<ReturnType<typeof createModuleTransition>>();

// Belongs above the part of a page that changes with the address, so that it
// lasts from one page to the next.
export const ModuleTransitionProvider: ParentComponent = (props) => (
  <ModuleTransitionContext.Provider value={createModuleTransition()}>
    {props.children}
  </ModuleTransitionContext.Provider>
);

const useModuleTransition = () => {
  const moduleTransition = useContext(ModuleTransitionContext);
  if (!moduleTransition) {
    throw new Error(
      "ModuleTransition must be used within a ModuleTransitionProvider",
    );
  }
  return moduleTransition;
};

// The wrapper takes no padding or border, so that a module's margins still
// collapse through it.
export const ModuleTransition: ParentComponent<{ index: number }> = (props) => {
  const moduleTransition = useModuleTransition();

  return (
    <div
      data-module-slot
      ref={(element) => moduleTransition.track(element, () => props.index)}
      class={cx(
        transitionClass,
        moduleTransition.isOut()
          ? "pointer-events-none -translate-y-3 opacity-0 delay-[calc(var(--module-leave-order)*var(--module-transition-stagger))]"
          : cx(
              "delay-[calc((var(--module-index)_-_var(--module-skipped,0))*var(--module-transition-stagger))]",
              hiddenStartClass,
            ),
      )}
      style={{
        "--module-index": props.index,
        "--module-leave-order": moduleTransition.leaveOrder(props.index),
      }}
    >
      {props.children}
    </div>
  );
};
