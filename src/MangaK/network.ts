// SPDX-FileCopyrightText: 2027 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  BasicRateLimiter,
  PaperbackInterceptor,
  type Request,
  type Response,
} from "@paperback/types";

import { DOMAIN } from "./models";

export const mainRateLimiter = new BasicRateLimiter("rateLimiter", {
  numberOfRequests: 3,
  bufferInterval: 1,
  ignoreImages: true,
});

class MainInterceptor extends PaperbackInterceptor {
  override async interceptRequest(request: Request): Promise<Request> {
    return {
      ...request,
      headers: {
        ...request.headers,
        // The image servers reject requests without it
        referer: `${DOMAIN}/`,
        "user-agent": await Application.getDefaultUserAgent(),
      },
    };
  }

  override async interceptResponse(
    request: Request,
    response: Response,
    data: ArrayBuffer,
  ): Promise<ArrayBuffer> {
    if (response.status < 200 || response.status >= 300) {
      const reason = Application.arrayBufferToUTF8String(data).match(/"message":"([^"]+)"/)?.[1];
      throw new Error(
        `Request to ${request.url} failed with status ${response.status}${reason ? `: ${reason}` : ""}`,
      );
    }

    return data;
  }
}

export const mainInterceptor = new MainInterceptor("interceptor");

export async function makeRequest(request: Request): Promise<string> {
  const [, buffer] = await Application.scheduleRequest(request);
  return Application.arrayBufferToUTF8String(buffer);
}
