import nock from "nock";
import { describe, it, vi, expect, beforeEach } from "vitest";
import {
  rllc,
  RLLClient,
  RLLQueryConfig,
  RLLSpecialEventsResponse,
} from "../index.js";
import { specialEvents1 } from "./fixtures/specialEvents.js";

type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y
  ? 1
  : 2
  ? true
  : false;

type Expect<T extends true> = T;

describe("specialEvents method", () => {
  let client: RLLClient;

  beforeEach(() => {
    client = rllc("aac004f6-07ab-4f82-bff2-71d977072c56");
  });

  it("should execute a query with no args", async () => {
    const scope = nock("https://fdo.rocketlaunch.live", {
      reqheaders: {
        authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
      },
    })
      .get("/json/special_events")
      .query((actualQueryObject) => {
        return Object.keys(actualQueryObject).length === 0;
      })
      .reply(200, {});

    await client.specialEvents();

    scope.done();
  });

  it("should return the special events response", async () => {
    const scope = nock("https://fdo.rocketlaunch.live")
      .get("/json/special_events")
      .reply(200, { count: 1, result: specialEvents1 });

    const response = await client.specialEvents();

    scope.done();

    expect(response).toEqual({ count: 1, result: specialEvents1 });
  });

  it("should not type auth or pagination properties on the response", () => {
    type _Keys = Expect<
      Equal<keyof RLLSpecialEventsResponse, "count" | "result">
    >;

    const response: RLLSpecialEventsResponse = {
      count: 1,
      result: specialEvents1,
    };

    expect(response.count).toBe(1);
  });

  it("should warn if combining id with another param", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementationOnce(() => {});

    const testParams = { id: 5, page: 2 };

    const params = new URLSearchParams(
      testParams as unknown as Record<string, string>
    );

    const scope = nock("https://fdo.rocketlaunch.live", {
      reqheaders: {
        authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
      },
    })
      .get("/json/special_events")
      .query(params)
      .reply(200, {});

    await client.specialEvents(testParams);

    scope.done();

    expect(spy).toHaveBeenCalledWith(
      "[RLL Client]: Using 'id', 'slug', or 'cospar_id' as query parameters generally returns a single result. Combining it with other parameters may not be achieving the result you expect."
    );
  });

  it("should warn if using invalid query params", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementationOnce(() => {});

    const testParams = { inactive: false };

    const params = new URLSearchParams({} as unknown as Record<string, string>);

    const scope = nock("https://fdo.rocketlaunch.live", {
      reqheaders: {
        authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
      },
    })
      .get("/json/special_events")
      .query(params)
      .reply(200, {});

    await client.specialEvents(testParams as RLLQueryConfig.SpecialEvents);

    scope.done();

    expect(spy).toHaveBeenCalledWith(
      '[RLL Client]: Parameter "inactive" is not a valid option for the special_events endpoint. It will be ignored.'
    );
  });

  it("should throw if passed invalid query params object", () => {
    expect(() => client.specialEvents(5 as unknown as RLLQueryConfig.SpecialEvents)).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() => client.specialEvents("5" as unknown as RLLQueryConfig.SpecialEvents)).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() => client.specialEvents(null as unknown as RLLQueryConfig.SpecialEvents)).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() =>
      client.specialEvents(BigInt(5) as unknown as RLLQueryConfig.SpecialEvents)
    ).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() =>
      client.specialEvents(Symbol() as unknown as RLLQueryConfig.SpecialEvents)
    ).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() => client.specialEvents([] as unknown as RLLQueryConfig.SpecialEvents)).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() => client.specialEvents(false as unknown as RLLQueryConfig.SpecialEvents)).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
    expect(() =>
      client.specialEvents((() => 5) as unknown as RLLQueryConfig.SpecialEvents)
    ).to.throw(
      "[RLL Client]: Invalid type for query options. Must be an object."
    );
  });

  describe("page parameter", () => {
    it("should throw on malformed string page", async () => {
      expect(() =>
        client.specialEvents({ page: "banana" } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed array page", () => {
      expect(() =>
        client.specialEvents({ page: [] } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed object page", () => {
      expect(() =>
        client.specialEvents({ page: {} } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed date page", () => {
      expect(() =>
        client.specialEvents({ page: new Date() } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed boolean page", () => {
      expect(() =>
        client.specialEvents({ page: false } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed null page", () => {
      expect(() =>
        client.specialEvents({ page: null } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed function page", () => {
      expect(() =>
        client.specialEvents({ page: () => 5 } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed symbol page", () => {
      expect(() =>
        client.specialEvents({ page: Symbol() } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should throw on malformed bigint page", () => {
      expect(() =>
        client.specialEvents({ page: BigInt(5) } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "page": Must be a number.`
      );
    });

    it("should execute corectly with page number", async () => {
      const testParams = { page: 6 };

      const params = new URLSearchParams({ page: 6 } as unknown as Record<
        string,
        string
      >);

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();
    });

    it("should convert string page to number", async () => {
      const testParams = { page: "5" };

      const params = new URLSearchParams({ page: 5 } as unknown as Record<
        string,
        string
      >);

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();
    });

    it("should ignore undefined page", async () => {
      const spy = vi.spyOn(console, "warn").mockImplementationOnce(() => {});

      const testParams = { page: undefined };

      const params = new URLSearchParams(
        {} as unknown as Record<string, string>
      );

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();

      expect(spy).toHaveBeenCalledWith(
        '[RLL Client]: Parameter "page" is undefined and will be ignored.'
      );
    });
  });

  describe("id parameter", () => {
    it("should throw on malformed string id", async () => {
      expect(() =>
        client.specialEvents({ id: "banana" } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed array id", () => {
      expect(() =>
        client.specialEvents({ id: [] } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed object id", () => {
      expect(() =>
        client.specialEvents({ id: {} } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed date id", () => {
      expect(() =>
        client.specialEvents({ id: new Date() } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed boolean id", () => {
      expect(() =>
        client.specialEvents({ id: false } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed null id", () => {
      expect(() =>
        client.specialEvents({ id: null } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed function id", () => {
      expect(() =>
        client.specialEvents({ id: () => 5 } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed symbol id", () => {
      expect(() =>
        client.specialEvents({ id: Symbol() } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should throw on malformed bigint id", () => {
      expect(() =>
        client.specialEvents({ id: BigInt(5) } as unknown as RLLQueryConfig.SpecialEvents)
      ).to.throw(
        `Malformed query parameter for resource "special_events" and parameter: "id": Must be a number.`
      );
    });

    it("should execute correctly with id number", async () => {
      const testParams = { id: 6 };

      const params = new URLSearchParams({ id: 6 } as unknown as Record<
        string,
        string
      >);

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();
    });

    it("should convert string id to number", async () => {
      const testParams = { id: "5" };

      const params = new URLSearchParams({ id: 5 } as unknown as Record<
        string,
        string
      >);

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();
    });

    it("should ignore undefined id", async () => {
      const spy = vi.spyOn(console, "warn").mockImplementationOnce(() => {});

      const testParams = { id: undefined };

      const params = new URLSearchParams(
        {} as unknown as Record<string, string>
      );

      const scope = nock("https://fdo.rocketlaunch.live", {
        reqheaders: {
          authorization: "Bearer aac004f6-07ab-4f82-bff2-71d977072c56",
        },
      })
        .get("/json/special_events")
        .query(params)
        .reply(200, {});

      await client.specialEvents(testParams);

      scope.done();

      expect(spy).toHaveBeenCalledWith(
        '[RLL Client]: Parameter "id" is undefined and will be ignored.'
      );
    });
  });
});
