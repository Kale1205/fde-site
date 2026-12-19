<section id="receiving" class="bk-walk" aria-labelledby="receiving-title">
  <p class="bk-overline">IMS 开发版　/　入库示例</p>
  <h2 id="receiving-title">三步记下一笔入库</h2>
  <p class="bk-deck">店里原有 2 支圆珠笔，今天又收到 18 支。<br>入库后，库存变为 20 支。<strong>2 ＋ 18 ＝ 20</strong></p>
  <ol class="bk-frames">
    <li>
      <a class="bk-shot bk-select" href="../assets/ims-stock-select.png" aria-label="放大第 1 张图，查看入库前的库存">
        <img src="../assets/ims-stock-select.png" width="900" height="700" loading="lazy" alt="商品 DEMO-011 的库存为 2 支，系统提示库存偏低。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>01</b> 查找商品</h3>
      <p>搜索 DEMO-011，选中圆珠笔。商品名称右侧的“2”就是入库前的库存数量。</p>
    </li>
    <li>
      <a class="bk-shot bk-receive" href="../assets/ims-stock-receive.png" aria-label="放大第 2 张图，查看入库数量">
        <img src="../assets/ims-stock-receive.png" width="900" height="700" loading="lazy" alt="操作类型为入库，数量栏填入了本次收到的 18 支。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>02</b> 输入本次到货数量</h3>
      <p>选择“<span lang="ja">入荷</span>”（入库），在数量栏输入 18，点击“<span lang="ja">在庫変更を確定</span>”（确认库存变更）。</p>
    </li>
    <li>
      <a class="bk-shot bk-history" href="../assets/ims-stock-history.png" aria-label="放大第 3 张图，核对库存和变动记录">
        <img src="../assets/ims-stock-history.png" width="900" height="700" loading="lazy" alt="圆珠笔库存更新为 20 支，最近一条入库记录显示 +18。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>03</b> 核对库存和记录</h3>
      <p>商品行显示的 20 是现有库存。再看下方的库存变动记录，“+18”表示这次新入库了 18 支。</p>
    </li>
  </ol>
  <p class="bk-hint">截图来自开发版，使用日文界面和示例数据。点击图片可放大查看。</p>
  <div class="bk-clip">
    <a class="bk-next" href="goals.html#layered-desk">观看另一笔入库的操作视频（英文界面，纸杯 3 ＋ 17 ＝ 20）</a>
  </div>
</section>
<section id="development" class="ims-cm-v9 ims-cm-v9-product" aria-labelledby="own-title">
  <h2 id="own-title">为自己的业务开发应用</h2>
  <p>如果收货时还要验货，您可以考虑 IMS License Plus。我们计划提供源代码和内部修改权，方便您自行调整入库流程和输入字段。</p>
  <figure>
    <ims-pc-demo class="ims-cm-v9-embed" aria-hidden="true"></ims-pc-demo>
    <figcaption>中文界面为设计示意，使用虚构数据。首版应用计划仅提供英文和日文界面。</figcaption>
  </figure>
</section>
