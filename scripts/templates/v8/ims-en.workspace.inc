<section class="demo-workspace" id="imsDemoRoot" aria-label="IMS v1.0 sample inventory workspace">
      <div class="demo-kpis">
        <div class="demo-kpi"><small>Active products</small><strong id="kpiItems">6</strong></div>
        <div class="demo-kpi"><small>Low stock</small><strong id="kpiLow">1</strong></div>
        <div class="demo-kpi"><small>Out of stock</small><strong id="kpiOut">1</strong></div>
        <div class="demo-kpi"><small>Demo actions</small><strong id="kpiActions">0</strong></div>
      </div>
      <div class="demo-app-grid">
        <div class="demo-inventory-panel">
          <div class="demo-panel-head"><div><p class="eyebrow">CURRENT INVENTORY</p><h2>Stock by location</h2></div><button id="demoReset" class="button button-secondary light" type="button">Reset demo</button></div>
          <label class="demo-search-label" for="demoSearch">Search products</label>
          <input id="demoSearch" class="faq-search" type="search" placeholder="Product, SKU, or barcode" autocomplete="off">
          <div class="demo-table-wrap">
            <table class="demo-table">
              <thead><tr><th>Product</th><th>Main / A-01</th><th>Osaka / B-02</th><th>Total</th><th>Health</th><th></th></tr></thead>
              <tbody id="inventoryBody"></tbody>
            </table>
          </div>
          <p class="demo-empty" id="demoEmpty" hidden>No matching products.</p>
        </div>
        <form class="demo-operation-panel" id="demoOperationForm">
          <p class="eyebrow">SIMULATED STOCK COMMAND</p>
          <h2>Record an operation</h2>
          <label for="demoOperation">Operation</label>
          <select id="demoOperation" name="operation">
            <option value="receive">Receive</option>
            <option value="transfer">Transfer</option>
            <option value="count">Count</option>
            <option value="ship">Ship</option>
          </select>
          <label for="demoProduct">Product</label>
          <select id="demoProduct" name="product"></select>
          <div id="demoSourceField"><label for="demoSource">Source location</label><select id="demoSource" name="source"></select></div>
          <div id="demoDestinationField"><label for="demoDestination">Destination location</label><select id="demoDestination" name="destination"></select></div>
          <label for="demoQuantity" id="demoQuantityLabel">Quantity received</label>
          <input id="demoQuantity" name="quantity" type="number" min="1" step="1" value="5" inputmode="numeric" required>
          <p class="demo-field-help" id="demoOperationHelp">Adds stock to the selected destination.</p>
          <button class="button button-primary" id="demoApply" type="submit">Record receive</button>
          <p class="demo-result" id="demoResult" role="status" aria-live="polite">Choose an operation to update the temporary sample inventory.</p>
        </form>
      </div>
      <section class="demo-history" aria-labelledby="demoHistoryTitle">
        <div class="demo-panel-head"><div><p class="eyebrow">APPEND-ONLY PREVIEW</p><h2 id="demoHistoryTitle">Recent movement history</h2></div><small>Latest first</small></div>
        <div class="demo-table-wrap"><table class="demo-table demo-history-table"><thead><tr><th>Time</th><th>Operation</th><th>Product</th><th>Location</th><th>Change</th><th>Reference</th></tr></thead><tbody id="demoHistoryBody"></tbody></table></div>
      </section>
      <div class="demo-scope-grid">
        <div><strong>Included in this simulation</strong><p>SKU/barcode search, Receive, Transfer, Count, Ship, non-negative stock, three-state inventory health, and movement history.</p></div>
        <div><strong>Native app: in development</strong><p>Planned launch support is Windows only. Supported Windows versions and system requirements will be published before sales open. iOS and iPadOS versions are planned for future support, with no confirmed release date. macOS is not supported. Upgrade, restore and recovery are not available in the current development build.</p></div>
      </div>
      <p class="demo-note">This preview uses synthetic sample data in page memory only. Refreshing or resetting the page discards every change. It does not establish completion, security validation or release of the native app.</p>
    </section>
