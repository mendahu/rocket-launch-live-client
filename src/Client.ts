import {
  RLLClientOptions,
  RLLEndPoint,
  RLLEntity,
  RLLQueryConfig,
  RLLResponse,
  RLLSpecialEventsResponse,
} from "./types/application.js";
import {
  fetcher,
  DEFAULT_REQUEST_TIMEOUT_MS,
  DEFAULT_MAX_RESPONSE_BYTES,
} from "./fetcher.js";
import {
  apiKeyValidator,
  optionsValidator,
  queryOptionsValidator,
} from "./utils.js";

/**
 * Class representing a RocketLaunch.Live client
 * @class
 */
export class RLLClient {
  private apiKey: string;
  private config = {
    keyInQueryParams: false,
    timeoutMs: DEFAULT_REQUEST_TIMEOUT_MS,
    maxResponseBytes: DEFAULT_MAX_RESPONSE_BYTES,
  };

  /**
   * Create a new RocketLaunch.live Client
   *
   * @param {string} apiKey - Your RocketLaunch.Live API Key
   * @param {Object} [options] - Optional Client Configuration options
   * @param {boolean} options.keyInQueryParams - Set to true to send your API Key via Query parameters instead of Authorization Header (not recommended)
   * @param {number} options.timeoutMs - HTTP request timeout in milliseconds (default 30000)
   * @param {number} options.maxResponseBytes - Max decompressed response body size in bytes (default 10 MiB)
   *
   */
  constructor(apiKey: string, options?: RLLClientOptions) {
    // Validate API Key is a valid UUID format
    // Constructor throws if not
    this.apiKey = apiKeyValidator(apiKey);

    if (!options) {
      return;
    }

    // Validate Options with warnings or throws
    optionsValidator(options);

    if (options.keyInQueryParams) {
      this.config.keyInQueryParams = options.keyInQueryParams;
    }

    if (options.timeoutMs !== undefined) {
      this.config.timeoutMs = options.timeoutMs;
    }

    if (options.maxResponseBytes !== undefined) {
      this.config.maxResponseBytes = options.maxResponseBytes;
    }
  }

  /**
   * Used internally to make API query
   *
   * @private
   *
   * @template T
   *
   * @param {string} endpoint - API endpoint (ie. "/launches")
   * @param {URLSearchParams} params - API Search Params
   *
   * @returns {Promise<T>}
   */
  private query<T>(endpoint: string, params: URLSearchParams): Promise<T> {
    return fetcher<T>(
      this.apiKey,
      endpoint,
      params,
      this.config.keyInQueryParams,
      this.config.timeoutMs,
      this.config.maxResponseBytes
    );
  }

  /**
   * Execute a launches query with pre-built search params.
   * Prefer {@link RLLClient.launches} for normal use; this exists for the
   * `rocket-launch-live-client/watcher` subpath.
   *
   * @public
   */
  public queryLaunches(
    params: URLSearchParams
  ): Promise<RLLResponse<RLLEntity.Launch[]>> {
    return this.query<RLLResponse<RLLEntity.Launch[]>>(
      RLLEndPoint.LAUNCHES,
      params
    );
  }

  /**
   * Fetch launch companies
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Company Search Options
   * @param {number | string} options.id - Company id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.name - Company name
   * @param {ISO3166Alpha2.CountryCode} options.country_code - ISO 3166 Alpha 2 Country Code
   * @param {boolean} options.inactive - Company inactive status
   *
   * @returns {Promise<RLLResponse<RLLEntity.Company[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.companies({ country_code: "US" })
   */
  public companies(
    options?: RLLQueryConfig.Companies
  ): Promise<RLLResponse<RLLEntity.Company[]>> {
    const params = queryOptionsValidator(RLLEndPoint.COMPANIES, options);
    return this.query<RLLResponse<RLLEntity.Company[]>>(
      RLLEndPoint.COMPANIES,
      params
    );
  }

  /**
   * Fetch launches
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Search Options
   * @param {number | string} options.id - Launch id
   * @param {number | string} options.page - Page number of results
   * @param {string} options.cospar_id - Launch COSPAR ID (ie. 2022-123)
   * @param {Date | string} options.before_date - Only return launches before this date
   * @param {Date | string} options.after_date - Only return launches after this date
   * @param {Date | string} options.modified_since - Only return launches with API changes after this date
   * @param {number | string} options.location_id - Launches from this Location
   * @param {number | string} options.pad_id - Launches from this Pad
   * @param {number | string} options.provider_id - Launches from this Company
   * @param {number | string} options.tag_id - Launches with this Tag
   * @param {number | string} options.vehicle_id - Launches on this Vehicle
   * @param {ISO3166Alpha2.StateCodeUS} options.state_abbr - ISO 3166 Alpha 2 US State Code
   * @param {ISO3166Alpha2.CountryCode} options.country_code - ISO 3166 Alpha 2 Country Code
   * @param {number | string} options.search - Launches matching this search string
   * @param {number | string} options.slug - Launches matching this unique slug
   * @param {number | string} options.limit - Limit results (default 25, max 25)
   * @param {'asc' | 'desc'} options.direction - Launches matching this unique slug
   *
   * @returns {Promise<RLLResponse<RLLEntity.Launch[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.launches({ after_date: new Date("2022-10-10") })
   */
  public launches(
    options?: RLLQueryConfig.Launches
  ): Promise<RLLResponse<RLLEntity.Launch[]>> {
    const params = queryOptionsValidator(RLLEndPoint.LAUNCHES, options);
    return this.query<RLLResponse<RLLEntity.Launch[]>>(
      RLLEndPoint.LAUNCHES,
      params
    );
  }

  /**
   * Fetch launch locations
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Location Search Options
   * @param {number | string} options.id - Location id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.name - Location name
   * @param {ISO3166Alpha2.StateCodeUS} options.state_abbr - ISO 3166 Alpha 2 US State Code
   * @param {ISO3166Alpha2.CountryCode} options.country_code - ISO 3166 Alpha 2 Country Code
   *
   * @returns {Promise<RLLResponse<RLLEntity.Location[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.locations({ country_code: "US" })
   */
  public locations(
    options?: RLLQueryConfig.Locations
  ): Promise<RLLResponse<RLLEntity.Location[]>> {
    const params = queryOptionsValidator(RLLEndPoint.LOCATIONS, options);
    return this.query<RLLResponse<RLLEntity.Location[]>>(
      RLLEndPoint.LOCATIONS,
      params
    );
  }

  /**
   * Fetch launch Missions
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Mission Search Options
   * @param {number | string} options.id - Mission id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.name - Mission name
   *
   * @returns {Promise<RLLResponse<RLLEntity.Mission[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.missions({ name: "Mars 2020" })
   */
  public missions(
    options?: RLLQueryConfig.Missions
  ): Promise<RLLResponse<RLLEntity.Mission[]>> {
    const params = queryOptionsValidator(RLLEndPoint.MISSIONS, options);
    return this.query<RLLResponse<RLLEntity.Mission[]>>(
      RLLEndPoint.MISSIONS,
      params
    );
  }

  /**
   * Fetch launch pads
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Pad Search Options
   * @param {number | string} options.id - Pad id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.name - Pad name
   * @param {ISO3166Alpha2.StateCodeUS} options.state_abbr - ISO 3166 Alpha 2 US State Code
   * @param {ISO3166Alpha2.CountryCode} options.country_code - ISO 3166 Alpha 2 Country Code
   *
   * @returns {Promise<RLLResponse<RLLEntity.Pad[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.pads({ country_code: "US" })
   */
  public pads(
    options?: RLLQueryConfig.Pads
  ): Promise<RLLResponse<RLLEntity.Pad[]>> {
    const params = queryOptionsValidator(RLLEndPoint.PADS, options);
    return this.query<RLLResponse<RLLEntity.Pad[]>>(RLLEndPoint.PADS, params);
  }

  /**
   * Fetch special events
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Special Event Search Options
   * @param {number | string} options.id - Special Event id
   * @param {number | string} options.page - Page number of results
   *
   * @returns {Promise<RLLSpecialEventsResponse>} Array of special events with a count. Unlike other endpoints, auth and pagination properties are not included.
   *
   * @example
   *
   * const response = await client.specialEvents()
   */
  public specialEvents(
    options?: RLLQueryConfig.SpecialEvents
  ): Promise<RLLSpecialEventsResponse> {
    const params = queryOptionsValidator(RLLEndPoint.SPECIAL_EVENTS, options);
    return this.query<RLLSpecialEventsResponse>(
      RLLEndPoint.SPECIAL_EVENTS,
      params
    );
  }

  /**
   * Fetch launch tags
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Tag Search Options
   * @param {number | string} options.id - Tag id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.text - Tag text
   *
   * @returns {Promise<RLLResponse<RLLEntity.Tag[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.tags({ text: "Crewed" })
   */
  public tags(
    options?: RLLQueryConfig.Tags
  ): Promise<RLLResponse<RLLEntity.Tag[]>> {
    const params = queryOptionsValidator(RLLEndPoint.TAGS, options);
    return this.query<RLLResponse<RLLEntity.Tag[]>>(RLLEndPoint.TAGS, params);
  }

  /**
   * Fetch launch Vehicles
   *
   * @public
   * @function
   *
   * @param {Object} [options] - Launch Vehicles Search Options
   * @param {number | string} options.id - Vehicle id
   * @param {number | string} options.page - Page number of results
   * @param {number | string} options.name - Vehicle name
   *
   * @returns {Promise<RLLResponse<RLLEntity.Vehicle[]>>} Array of companies wrapped in a standard RLL Response
   *
   * @example
   *
   * const response = await client.vehicles({ name: "Falcon 9" })
   */
  public vehicles(
    options?: RLLQueryConfig.Vehicles
  ): Promise<RLLResponse<RLLEntity.Vehicle[]>> {
    const params = queryOptionsValidator(RLLEndPoint.VEHICLES, options);
    return this.query<RLLResponse<RLLEntity.Vehicle[]>>(
      RLLEndPoint.VEHICLES,
      params
    );
  }
}
