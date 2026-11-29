<section class="demo-workspace" id="imsDemoRoot" aria-label="IMS v1.0 样本库存工作空间">
      <div class="demo-kpis">
        <div class="demo-kpi"><small>有效商品</small><strong id="kpiItems">6</strong></div>
        <div class="demo-kpi"><small>库存偏低</small><strong id="kpiLow">1</strong></div>
        <div class="demo-kpi"><small>缺货</small><strong id="kpiOut">1</strong></div>
        <div class="demo-kpi"><small>演示操作</small><strong id="kpiActions">0</strong></div>
      </div>
      <div class="demo-app-grid">
        <div class="demo-inventory-panel">
          <div class="demo-panel-head"><div><p class="eyebrow">当前库存</p><h2>各位置库存</h2></div><button id="demoReset" class="button button-secondary light" type="button">重置演示</button></div>
          <label class="demo-search-label" for="demoSearch">搜索商品</label>
          <input id="demoSearch" class="faq-search" type="search" placeholder="SKU或条码产品" autocomplete="off">
          <div class="demo-table-wrap">
            <table class="demo-table">
              <thead><tr><th>产品</th><th>主机 / A-01</th><th>大阪 / B-02</th><th>共计</th><th>库存状态</th><th></th></tr></thead>
              <tbody id="inventoryBody"></tbody>
            </table>
          </div>
          <p class="demo-empty" id="demoEmpty" hidden>没有匹配的产品。</p>
        </div>
        <form class="demo-operation-panel" id="demoOperationForm">
          <p class="eyebrow">模拟库存操作</p>
          <h2>记录操作</h2>
          <label for="demoOperation">操作</label>
          <select id="demoOperation" name="operation">
            <option value="receive">入库</option>
            <option value="transfer">调拨</option>
            <option value="count">盘点</option>
            <option value="ship">出库</option>
          </select>
          <label for="demoProduct">产品</label>
          <select id="demoProduct" name="product"></select>
          <div id="demoSourceField"><label for="demoSource">来源位置</label><select id="demoSource" name="source"></select></div>
          <div id="demoDestinationField"><label for="demoDestination">目标位置</label><select id="demoDestination" name="destination"></select></div>
          <label for="demoQuantity" id="demoQuantityLabel">实收数量</label>
          <input id="demoQuantity" name="quantity" type="number" min="1" step="1" value="5" inputmode="numeric" required>
          <p class="demo-field-help" id="demoOperationHelp">向所选目标位置添加库存。</p>
          <button class="button button-primary" id="demoApply" type="submit">收到记录</button>
          <p class="demo-result" id="demoResult" role="status" aria-live="polite">选择更新临时样本清单的操作 。</p>
        </form>
      </div>
      <section class="demo-history" aria-labelledby="demoHistoryTitle">
        <div class="demo-panel-head"><div><p class="eyebrow">追加式记录预览</p><h2 id="demoHistoryTitle">最近库存变动记录</h2></div><small>首次提交</small></div>
        <div class="demo-table-wrap"><table class="demo-table demo-history-table"><thead><tr><th>时间</th><th>操作</th><th>产品</th><th>地点</th><th>变动</th><th>参考</th></tr></thead><tbody id="demoHistoryBody"></tbody></table></div>
      </section>
      <div class="demo-scope-grid">
        <div><strong>包括在模拟中</strong><p>SKU/条码搜索、入库、调拨、盘点、出库、非负库存数量、三种库存状态及操作记录。</p></div>
        <div><strong>原生应用仍在开发中</strong><p>计划在发布时仅支持 Windows。支持的 Windows 版本与系统要求将在开放购买前公布。iOS 与 iPadOS 版本计划在后续提供，发布日期尚未确定。macOS 不受支持。当前开发版本尚不提供升级、还原与恢复功能。</p></div>
      </div>
      <p class="demo-note">本演示仅在当前页面内存中使用合成示例数据。重新加载或重置页面会清除所有更改，不能据此认定原生应用已完成、通过安全验证或正式发布。</p>
    </section>
