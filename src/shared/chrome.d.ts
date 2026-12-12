declare namespace chrome {
  namespace tabs {
    interface Tab {
      id?: number;
      url?: string;
      title?: string;
      active: boolean;
    }

    interface QueryInfo {
      active?: boolean;
      currentWindow?: boolean;
    }

    function query(queryInfo: QueryInfo): Promise<Tab[]>;
    function sendMessage<TReq = unknown, TRes = unknown>(
      tabId: number,
      message: TReq,
      callback?: (response: TRes | undefined) => void
    ): void;

    const onRemoved: {
      addListener(callback: (tabId: number) => void): void;
    };

    const onUpdated: {
      addListener(
        callback: (tabId: number, changeInfo: { status?: string; url?: string }) => void
      ): void;
    };
  }

  namespace runtime {
    interface LastError {
      message?: string;
    }

    interface MessageSender {
      tab?: tabs.Tab;
      id?: string;
      url?: string;
    }

    const lastError: LastError | undefined;

    function sendMessage<TReq = unknown, TRes = unknown>(
      message: TReq,
      callback?: (response: TRes | undefined) => void
    ): void;

    const onInstalled: {
      addListener(callback: () => void): void;
    };

    const onStartup: {
      addListener(callback: () => void): void;
    };

    const onMessage: {
      addListener(
        callback: (
          message: unknown,
          sender: MessageSender,
          sendResponse: (response?: unknown) => void
        ) => boolean | void
      ): void;
      removeListener(
        callback: (
          message: unknown,
          sender: MessageSender,
          sendResponse: (response?: unknown) => void
        ) => boolean | void
      ): void;
    };
  }

  namespace storage {
    interface StorageArea {
      get(keys: string | readonly string[]): Promise<Record<string, unknown>>;
      set(items: Record<string, unknown>): Promise<void>;
    }

    const local: StorageArea;
  }

  namespace contextMenus {
    interface CreateProperties {
      id: string;
      title: string;
      contexts: readonly string[];
    }

    interface OnClickData {
      menuItemId: string | number;
      pageUrl?: string;
      linkUrl?: string;
      selectionText?: string;
    }

    function removeAll(callback?: () => void): void;
    function create(createProperties: CreateProperties): void;

    const onClicked: {
      addListener(callback: (info: OnClickData, tab?: tabs.Tab) => void): void;
    };
  }

  namespace commands {
    const onCommand: {
      addListener(callback: (command: string) => void): void;
    };
  }

  namespace scripting {
    interface InjectionTarget {
      tabId: number;
    }

    interface InjectionResult<T> {
      result?: T;
    }

    function executeScript<T = unknown>(injection: {
      target: InjectionTarget;
      func?: () => T | Promise<T>;
      files?: readonly string[];
    }): Promise<InjectionResult<T>[]>;
  }

  namespace action {
    function setBadgeText(details: { text: string; tabId?: number }): void;
    function setBadgeBackgroundColor(details: { color: string; tabId?: number }): void;
  }

  namespace notifications {
    function create(options: {
      type: 'basic';
      iconUrl: string;
      title: string;
      message: string;
      priority?: number;
    }): void;
  }
}
