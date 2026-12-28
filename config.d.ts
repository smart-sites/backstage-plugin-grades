export interface Config {
  grades?: {
    /**
     * The Backstage proxy path that forwards to https://app.grades.com/api/v1. Default "/grades".
     * @visibility frontend
     */
    proxyPath?: string;
  };
}
