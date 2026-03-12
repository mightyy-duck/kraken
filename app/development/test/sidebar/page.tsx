"use client";
import { Fragment, useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

import { fetchWithTiming, type ApiErrorResponse } from "@/utils/api";
import { ConfigProps } from "@/configs/sidebar";
function Page() {
  const [isFetched, setFetched] = useState<boolean>(false);
  const [isLoading, setLoading] = useState<boolean>(true);
  const [configData, setConfigData] = useState<ConfigProps[]>([]);
  const [error, setError] = useState<string | null>();
  const endpoint = "/api/mock/config";
  const fetchConfig = async () => {
    setLoading(true);
    setFetched(false);

    // 2. Build the dynamic URL
    const url = new URL(endpoint, window.location.origin);

    // 3. Fetch with the constructed URL string
    const result = await fetchWithTiming(url.toString(), {});

    if (result.success) {
      const responseConfigData = result.data.menu;

      setConfigData(responseConfigData);
    } else {
      setError((result as ApiErrorResponse).error);
    }

    setLoading(false);
    setFetched(true);
  };

  useEffect(() => {
    // Only run this if we have lat/lon and we haven't already fetched the location.
    if (!isFetched) {
      if (!endpoint) {
        setFetched(true);
        setLoading(false);
        setError("PLEASE PROVIDE VALID REPORT-URL");
      }

      fetchConfig();
    }

    if (isFetched && error) {
      // addToast(error, { type: 'error', duration: 3000 })
    }
  }, [isFetched, error]); // Dependency: Only re-run when geolocInfo changes.

  if (isLoading)
    return (
      <Fragment>
        <Loader2 className="animate-spin" size={16} />
      </Fragment>
    );

  return (
    <>
      {configData &&
        configData.map((config, cfIdx) => (
          <Fragment key={`fragment-${config.title}-${cfIdx}`}>
            <div className="p-4">{config.title}</div>
          </Fragment>
        ))}
    </>
  );
}

export default Page;
