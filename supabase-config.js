"use strict";

/*
 * ISLAMIYAT
 * Lightweight read-only Supabase REST client.
 * Avoids depending on a third-party SDK CDN for core content.
 * Version: 2.0.1
 */
(function () {
  const CONFIG = Object.freeze({
    url: "https://gbvbrvalkttjmwfbkhva.supabase.co",
    publishableKey: "sb_publishable_-toTeZAsWaW_EzM4oX8GZw_qUlwdoyW"
  });

  if (window.supabaseClient) return;

  class ReadQuery {
    constructor(table) {
      this.table = table;
      this.params = new URLSearchParams();
      this.offset = null;
      this.limit = null;
    }

    select(columns) {
      this.params.set("select", columns || "*");
      return this;
    }

    eq(column, value) {
      this.params.set(column, "eq." + String(value));
      return this;
    }

    order(column, options) {
      const direction = options && options.ascending === false ? "desc" : "asc";
      const nextOrder = column + "." + direction;
      const currentOrder = this.params.get("order");
      this.params.set("order", currentOrder ? currentOrder + "," + nextOrder : nextOrder);
      return this;
    }

    range(from, to) {
      this.offset = Math.max(0, Number(from) || 0);
      this.limit = Math.max(0, Number(to) - this.offset + 1);
      return this;
    }

    async execute() {
      const params = new URLSearchParams(this.params);
      if (this.offset !== null) params.set("offset", String(this.offset));
      if (this.limit !== null) params.set("limit", String(this.limit));

      const endpoint = CONFIG.url + "/rest/v1/" +
        encodeURIComponent(this.table) + "?" + params.toString();

      try {
        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            "apikey": CONFIG.publishableKey,
            "Authorization": "Bearer " + CONFIG.publishableKey,
            "Accept": "application/json"
          },
          cache: "no-store"
        });

        let body = null;
        try {
          body = await response.json();
        } catch (parseError) {
          if (response.ok) throw parseError;
        }

        if (!response.ok) {
          const message = body && (body.message || body.error || body.hint);
          return {
            data: null,
            error: {
              message: message || ("Supabase request failed (" + response.status + ")"),
              status: response.status,
              details: body
            }
          };
        }

        if (!Array.isArray(body)) {
          throw new Error("Supabase returned an invalid content response.");
        }

        return { data: body, error: null };
      } catch (error) {
        return {
          data: null,
          error: {
            message: error && error.message
              ? error.message
              : "تعذر الاتصال بخدمة المحتوى.",
            status: 0
          }
        };
      }
    }

    then(resolve, reject) {
      return this.execute().then(resolve, reject);
    }
  }

  window.supabaseClient = Object.freeze({
    from(table) {
      if (!/^[a-zA-Z0-9_]+$/.test(String(table))) {
        throw new Error("Invalid table name.");
      }
      return new ReadQuery(table);
    }
  });

  window.ISLAMIYAT_SUPABASE = Object.freeze({
    initialized: true,
    version: "2.0.1",
    project: "islamiyat",
    transport: "native-read-only-rest"
  });

  console.info("ISLAMIYAT: Native read-only data client initialized.");
})();
