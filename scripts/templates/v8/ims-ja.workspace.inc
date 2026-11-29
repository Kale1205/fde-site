<section class="demo-workspace" id="imsDemoRoot" aria-label="IMS v1.0サンプル在庫画面">
      <div class="demo-kpis">
        <div class="demo-kpi"><small>有効商品</small><strong id="kpiItems">6</strong></div>
        <div class="demo-kpi"><small>要補充</small><strong id="kpiLow">1</strong></div>
        <div class="demo-kpi"><small>在庫切れ</small><strong id="kpiOut">1</strong></div>
        <div class="demo-kpi"><small>デモ操作</small><strong id="kpiActions">0</strong></div>
      </div>
      <div class="demo-app-grid">
        <div class="demo-inventory-panel">
          <div class="demo-panel-head"><div><p class="eyebrow">CURRENT INVENTORY</p><h2>保管場所別の在庫</h2></div><button id="demoReset" class="button button-secondary light" type="button">デモをリセット</button></div>
          <label class="demo-search-label" for="demoSearch">商品を検索</label>
          <input id="demoSearch" class="faq-search" type="search" placeholder="商品名・SKU・バーコード" autocomplete="off">
          <div class="demo-table-wrap">
            <table class="demo-table">
              <thead><tr><th>商品</th><th>本社 / A-01</th><th>大阪 / B-02</th><th>合計</th><th>在庫状態</th><th></th></tr></thead>
              <tbody id="inventoryBody"></tbody>
            </table>
          </div>
          <p class="demo-empty" id="demoEmpty" hidden>該当する商品はありません</p>
        </div>
        <form class="demo-operation-panel" id="demoOperationForm">
          <p class="eyebrow">SIMULATED STOCK COMMAND</p>
          <h2>在庫操作を記録</h2>
          <label for="demoOperation">操作</label>
          <select id="demoOperation" name="operation">
            <option value="receive">入庫</option>
            <option value="transfer">移動</option>
            <option value="count">棚卸</option>
            <option value="ship">出庫</option>
          </select>
          <label for="demoProduct">商品</label>
          <select id="demoProduct" name="product"></select>
          <div id="demoSourceField"><label for="demoSource">移動元</label><select id="demoSource" name="source"></select></div>
          <div id="demoDestinationField"><label for="demoDestination">移動先</label><select id="demoDestination" name="destination"></select></div>
          <label for="demoQuantity" id="demoQuantityLabel">入庫数量</label>
          <input id="demoQuantity" name="quantity" type="number" min="1" step="1" value="5" inputmode="numeric" required>
          <p class="demo-field-help" id="demoOperationHelp">選択した移動先へ在庫を追加します</p>
          <button class="button button-primary" id="demoApply" type="submit">入庫を記録</button>
          <p class="demo-result" id="demoResult" role="status" aria-live="polite">操作を選び、一時的なサンプル在庫を更新できます</p>
        </form>
      </div>
      <section class="demo-history" aria-labelledby="demoHistoryTitle">
        <div class="demo-panel-head"><div><p class="eyebrow">APPEND-ONLY PREVIEW</p><h2 id="demoHistoryTitle">最近の移動履歴</h2></div><small>新しい順</small></div>
        <div class="demo-table-wrap"><table class="demo-table demo-history-table"><thead><tr><th>時刻</th><th>操作</th><th>商品</th><th>保管場所</th><th>増減</th><th>参照</th></tr></thead><tbody id="demoHistoryBody"></tbody></table></div>
      </section>
      <div class="demo-scope-grid">
        <div><strong>このシミュレーションで試せること</strong><p>SKU・バーコード検索、入庫、移動、棚卸、出庫、マイナス在庫の防止、3段階の在庫状態、移動履歴</p></div>
        <div><strong>開発中のネイティブ版について</strong><p>発売時の対応環境はWindowsのみを予定しています。対応するWindowsのバージョンと動作要件は、販売開始前に提示します。iOS版・iPadOS版は今後対応予定ですが、提供時期は未定です。macOSには対応していません。現開発版ではアップグレード・復元・リカバリーを提供していません。</p></div>
      </div>
      <p class="demo-note">このデモでは合成サンプルデータをページ内メモリだけで使用します。再読み込みまたはリセットですべての変更が消えます。ネイティブ版の完成・セキュリティ検証・正式リリースを示すものではありません。</p>
    </section>
