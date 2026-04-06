export function Injectable(): ClassDecorator {
  return function (target: any) {
    return target;
  };
}

export function Inject(_token: any): ParameterDecorator {
  return function () {};
}

export function NgModule(_metadata: any): ClassDecorator {
  return function (target: any) {
    return target;
  };
}

export function Component(_metadata: any): ClassDecorator {
  return function (target: any) {
    return target;
  };
}
