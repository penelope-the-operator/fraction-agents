# fraction-agents

Kubernetes クラスタで飼う、特化した AI エージェントの置き場。

各エージェントは独立したサービスとして立ち、A2A プロトコルで依頼を受ける。
設計の決定は `docs/adr/` に置く。

## ADR

- [0001. エージェントを独立したサービスとして飼い、A2A で話す](docs/adr/0001-agents-as-services-over-a2a.md)
- [0002. エージェントの中身の作り方](docs/adr/0002-generic-host-and-dedicated-agents.md)
- [0003. 呼び出し元の認証は ServiceAccount と TokenReview で行う](docs/adr/0003-caller-auth-with-serviceaccounts.md)
- [0004. Wiki 管理人は PR で書き込み、マージは本人の指示でだけ行う](docs/adr/0004-wiki-keeper-writes-through-pull-requests.md)
- [0005. Claude・Codex・Pi からは公式の a2a-cli と共通のスキルで呼ぶ](docs/adr/0005-call-agents-with-a2a-cli-and-shared-skill.md)
- [0006. エージェントは既存の Ingress でインターネットに出し、守りは認証に任せる](docs/adr/0006-expose-agents-through-ingress.md)
- [0007. 汎用ホストは A2A のアダプタが context ごとに Pi を子プロセスで動かす](docs/adr/0007-generic-host-runs-pi-per-context.md)
- [0008. エージェントの定義は Pi の agentDir で持ち、ログインはエージェントごとに分ける](docs/adr/0008-agent-definition-as-pi-agent-dir.md)
- [0009. Wiki 管理人の置き方と、GitHub への書き込みの門番](docs/adr/0009-wiki-keeper-placement-and-gatekeeping.md)
- [0010. manifest は汎用の base をこのリポジトリに、環境固有の overlay を private のリポジトリに置く](docs/adr/0010-manifest-base-and-private-overlay.md)
- [0011. エージェントは StatefulSet で動かし、ボリュームは volumeClaimTemplates で作る](docs/adr/0011-agent-as-statefulset.md)
- [0012. 画像の成果物は汎用ホストが保存し、URI の artifact で返す](docs/adr/0012-return-images-as-artifacts-by-uri.md)
- [0013. 調べもの係（web-researcher）: 検索は SearXNG、読めないときだけ headless Chrome](docs/adr/0013-web-researcher.md)
- [0014. カレンダー係（calendar-keeper）: サービスアカウントで共有されたカレンダーを読み、自分の予定だけを変える](docs/adr/0014-calendar-keeper.md)
- [0015. 返事の取り決めを A2A の拡張にし、submit_reply で受けた返事を DataPart で返す](docs/adr/0015-reply-contract-as-an-a2a-extension.md)
- [0016. Gmail Agent: 本人の OAuth で Gmail を読み取り専用で読み、毎朝の一次選別をなつみに返す](docs/adr/0016-gmail-agent.md)
- [0017. ニュース係: 情報源を定期的に取り込んで貯め、依頼の関心に沿って一次選別して返す](docs/adr/0017-news-agent.md)
- [0018. 依存の更新は Renovate に追わせ、公開から 7 日経った版だけを受け取る](docs/adr/0018-dependency-updates-with-renovate.md)
- [0019. 汎用ホストに、1 回の依頼の時間の上限と、係全体の同時実行の上限を足す](docs/adr/0019-task-time-limit-and-concurrency.md)
- [0020. 返事をレポートとして汎用ホストが保存し、Markdown と HTML で取らせる](docs/adr/0020-reports-saved-by-the-host.md)
- [0021. 人がレポートを見るページは A2A とは別の listener で出し、gated のアサーションで確かめる](docs/adr/0021-human-report-pages-behind-gated.md)
- [0022. deep research の係（deep-researcher）: ウェブと public のリポジトリを読み、実行せずにレポートにする](docs/adr/0022-deep-researcher.md)
- [0023. 呼び出し元が送るファイルは、バイトの part で受け、context の作業ディレクトリの inbox/ に置く](docs/adr/0023-receive-files-into-the-working-directory.md)
- [0024. Renovate のパッチ等は CI が通れば自動でマージし、Renovate の変更だけなら週に一度リリースする](docs/adr/0024-automerge-and-weekly-release-of-renovate-updates.md)
- [0025. 設定に挙げた呼び出し元には、機械の口で他の呼び出し元のレポートも読ませる](docs/adr/0025-callers-that-read-every-callers-reports.md)
- [0026. main への push ごとに image を `main` のタグで出し、外れた版を消す](docs/adr/0026-push-main-images-for-vulnerability-tracking.md)
- [0027. GitHub への書き込みを、App の鍵を持つ sidecar に代行させる](docs/adr/0027-github-writer-sidecar.md)
- [0028. 脆弱性への対応の係（vuln-responder）: 分析して VEX の注釈を PR で出す](docs/adr/0028-vuln-responder.md)
- [0029. vuln-responder の直しの PR がマージされたら、すぐ次のパッチ版を出す](docs/adr/0029-release-vulnerability-fixes-on-merge.md)
- [0030. 呼び出し元は gated 経由でも呼べるようにし、A2A の口でも gated のアサーションを確かめる](docs/adr/0030-callers-through-gated-assertions.md)
- [0031. 依存の更新は、コードオーナーの承認で GitHub がマージする](docs/adr/0031-merge-dependency-updates-on-code-owner-approval.md)
- [0032. 係は Task の状態の変化を A2A の push で送り、送り先は設定で許した URL に限る](docs/adr/0032-push-task-updates-to-allowed-urls.md)
- [0033. 成果物として PDF も返す](docs/adr/0033-return-pdfs-as-artifacts.md)

## 汎用ホスト

汎用ホストは、Pi を headless で動かして A2A で包む共通の image である（ADR 0002、0007）。
1 プロセスが 1 エージェントを受け持つ。

- A2A 1.0 を JSON-RPC over HTTP で受ける。公式の [`a2a-cli`](https://github.com/a2aproject/a2a-cli) からそのまま呼べる。
- Agent Card は `/.well-known/agent-card.json` に出す。名前・説明・スキルは設定から取る。Agent Card と `/healthz` だけは認証なしで返す。
  Ingress でインターネットに出す（ADR 0006）ので、エージェントの名前・説明・スキルは外から見える。Agent Card に秘密や内部の情報を書かない。
- それ以外の呼び出しには、ServiceAccount の token を `Authorization: Bearer` で付ける。token の audience は、どこを通って呼ぶかで決まる（下の「token を発行する」）。
- Service を直接呼ぶときは、audience `a2a` の token を付ける。
  ホストは TokenReview で確かめ、設定で許した ServiceAccount だけを受け付ける（ADR 0003）。
- 設定に `gated` を書いた係は、gated を通って来た呼び出しも受け付ける（ADR 0030）。
  呼び出し元は gated の audience の ServiceAccount token を `Authorization: Bearer` で付け、gated を通る係のホスト名で呼ぶ。
  gated が token を TokenReview で確かめ、`Authorization` を落として `Gated-Assertion` に ServiceAccount を載せて転送する。
  ホストはそのアサーションを人用のページ（ADR 0021）と同じ 8 段で確かめ、`sub` を `allowedCallers` と比べる。
  - `aud` は `publicUrl` のホスト名と比べる。係ごとに別のホスト名で出す前提である。
  - 呼び出し元の名前は、どちらの入口でも `system:serviceaccount:<namespace>:<name>` で、同じ呼び出し元として扱う。
  - `Gated-Assertion` が付いた要求は、アサーションだけで決める。`Authorization` は見ず、アサーションが落ちても Bearer では通さない。
    1〜7 段で落ちれば 401（`invalid assertion`）、主体が `allowedCallers` に無ければ 403（`caller not allowed`）。どの段で落ちたかはホストのログに残す。
  - `gated` を書かなければ、`Gated-Assertion` は無視し、Bearer の入口だけである。
- context はホストだけが採番する。contextId を付けずに送ると新しい context になる。
  contextId を付けられるのは、自分が前に受け取った context だけである。他人の context や、存在しない contextId はエラーになる。
- context ごとに `pi --mode rpc --session <file>` を 1 つ立てる。セッションのファイル名はホストが決める。
  - 同じ context の次の Task は同じプロセスに送る。プロセスが落ちていれば、同じファイルで起動し直して続ける。
  - 1 つの context で同時に走る Task は 1 つだけである。走っている間に同じ context へ送った Task は `REJECTED` で返す。
  - 一定時間使われなかったプロセスは止める。一定期間使われなかった context は、セッションのファイルと Task の記録ごと消す。
  - 設定の `contextWorkspace` があれば、context ごとに `<workDir>/<contextId>` で pi を動かす（下の「context ごとの作業ディレクトリ」）。
- 1 つの Task は、pi への 1 回の prompt である。
  - 最後の assistant の文を、`response` という名前の artifact として返す。
    エージェントが `submit_reply` で返事を出したときは、その返事を Markdown にした文を返し、拡張を有効にした呼び出し元には DataPart も付ける（下の「構造のある返事」）。
  - エージェントが画像や PDF を添えたときは、その後にファイルごとの artifact を足す（下の「画像の成果物」）。
  - モデルの呼び出しが失敗したら `FAILED`、pi が途中で終了したら `FAILED`、CancelTask で止めたら `CANCELED` になる。
  - 続きの依頼は、同じ contextId で新しいメッセージを送る。
  - pi の中の拡張が呼び出し元に質問したとき（下の「聞き返し」）だけ、Task は `INPUT_REQUIRED` で止まる。
    その Task の taskId を付けたメッセージが答えになる。それ以外の Task に taskId を付けたメッセージは受け付けない。
- 結果は、`returnImmediately` ですぐ返してから GetTask で取りに行く使い方を基本とする。ストリーミングは出していない。
  設定の `pushNotifications` を書いた係は、Task の状態の変化を、許した URL へ push で知らせる（下の「push 通知」）。push は poll の代わりではない。
- Task と context の記録は SQLite に持つので、ホストを再起動しても GetTask と ListTasks で取れる。
  再起動の時点で走っていた Task と答えを待っていた Task は `FAILED` にする。ListTasks は呼び出し元の Task だけを返す。

### 設定

設定は JSON のファイル 1 つである。秘密は置かない。

| 項目 | 必須 | 既定 | 意味 |
|---|---|---|---|
| `name` | 必須 | | Agent Card の名前 |
| `description` | 必須 | | Agent Card の説明 |
| `version` | | `0.0.0` | Agent Card の版 |
| `skills` | | `[]` | Agent Card のスキル。各要素は `id`・`name`・`description`（必須）と `tags`・`examples` |
| `publicUrl` | 必須 | | 呼び出し元から見たこのエージェントの URL。Agent Card に載せる |
| `port` | | `8080` | listen するポート |
| `allowedCallers` | 必須 | | 受け付ける ServiceAccount。`system:serviceaccount:<namespace>:<name>` の形で書く |
| `gated` | | なし | gated を通って来た呼び出しを、gated のアサーションで受け付ける（上、ADR 0030）。書くなら次の 2 つは必須。人用のページ（`reports.web`）もこれを使う |
| `gated.issuer` | 必須 | | 受け付けるアサーションの発行元（gated の中央認証ホストの origin。例 `https://auth.example.test`） |
| `gated.jwksUrl` | 必須 | | gated の公開鍵の JWKS の URL（例 `https://auth.example.test/__gated/jwks.json`） |
| `agentDir` | 必須 | | pi の agentDir（AGENTS.md、settings.json、auth.json の置き場）。絶対パス |
| `dataDir` | 必須 | | ホストのデータ領域。`state.db`（Task と context）と `sessions/`（セッションのファイル）を置く。絶対パス |
| `workDir` | | `<dataDir>/work` | pi を動かす作業ディレクトリ。絶対パス |
| `idleTimeoutSeconds` | | `1800`（30 分） | 使われなくなった pi のプロセスを止めるまでの秒数 |
| `sessionRetentionSeconds` | | `604800`（7 日） | 使われなくなった context を消すまでの秒数 |
| `piCommand` | | `["pi"]` | pi を起動するコマンド。後ろに `--mode rpc --session <file>` を足して起動する |
| `passEnv` | | `[]` | 既定の最小限に加えて pi に渡す環境変数の名前。名前だけを書き、値はホストの環境から取る |
| `inputTimeoutSeconds` | | `86400`（1 日） | 質問への答えを待つ秒数。過ぎたら質問を取り下げ、Task を `FAILED` にする |
| `artifactRetentionSeconds` | | `604800`（7 日） | 画像・PDF の成果物を返し続ける秒数。作ってから数え、過ぎたら 404 にして消す |
| `contextWorkspace` | | なし | context ごとの作業ディレクトリを用意するコマンド。`prepare`（必須）と `remove` の 2 つで、どちらもコマンドの配列 |
| `taskTimeLimitSeconds` | | なし（上限なし） | 1 回の依頼が働いてよい秒数。順番待ちと答え待ちの時間は数えない（下の「時間の上限」） |
| `taskTimeLimitGraceSeconds` | | `300`（5 分） | 時間の上限を告げてから、prompt を止めるまでの猶予の秒数 |
| `maxConcurrentTasks` | | なし（上限なし） | 係全体で同時に働く依頼の数。超えた依頼は `SUBMITTED` のまま順番を待つ（下の「同時に働く依頼の数」） |
| `reports` | | なし | 返事をレポートとして残す（下の「レポート」）。`{}` で有効になる |
| `reports.dir` | | `<dataDir>/reports` | レポートの置き場。絶対パス。backup はこのディレクトリだけを取ればよい |
| `reports.readAllCallers` | | なし | 機械の口で、すべての呼び出し元のレポートを取れ・一覧できる呼び出し元の並び。`allowedCallers` と同じく `system:serviceaccount:<namespace>:<name>` で書き、`allowedCallers` に含まれていること。消すのは持ち主だけのまま（下の「レポート」、ADR 0025） |
| `reports.web` | | なし | 人用のページの listener（下の「人用のページ」）。書くなら次の項目は、`reports.web.gated` を除いてすべて必須 |
| `reports.web.port` | 必須 | | 人用の listener のポート。`port` とは別にする |
| `reports.web.publicUrl` | 必須 | | 人から見た人用のページの URL。返事に足す URL と、アサーションの `aud` と比べるホスト名に使う |
| `reports.web.gated` | | `gated` | 人用のページで受け付けるアサーションの `issuer` と `jwksUrl`。トップレベルの `gated` があれば省け、両方を書くなら同じ値にする（違えば起動しない） |
| `reports.web.gated.issuer` | 必須 | | 受け付けるアサーションの発行元（gated の中央認証ホストの origin） |
| `reports.web.gated.jwksUrl` | 必須 | | gated の公開鍵の JWKS の URL |
| `reports.web.allowedSubjects` | 必須 | | 見てよい主体の並び（例 `github:<login>`）。gated の NetworkRole と同じ主体を書く |
| `pushNotifications` | | なし | push の設定を受け、Task の状態の変化を送る（下の「push 通知」、ADR 0032）。書かなければ Agent Card は `pushNotifications: false` のまま |
| `pushNotifications.allowedUrlPrefixes` | 必須 | | push の送り先として許す URL の接頭辞の並び（例 `https://caller.example.test/v1/a2a-push`）。空にできない。`https` の絶対 URL で、ユーザー名・パスワード・クエリ・フラグメントを含めば起動しない |

例:

```json
{
  "name": "wiki-keeper",
  "description": "Wiki を読み、PR で書き換える。",
  "skills": [{ "id": "ingest", "name": "取り込み", "description": "原文を Wiki に取り込む。" }],
  "publicUrl": "https://agents.example.test/wiki-keeper/",
  "allowedCallers": [
    "system:serviceaccount:fraction-agents:owner",
    "system:serviceaccount:fraction-agents:claude"
  ],
  "agentDir": "/agent",
  "dataDir": "/data"
}
```

### 環境変数

ホストが読むもの:

| 変数 | 意味 |
|---|---|
| `FRACTION_AGENTS_CONFIG` | 設定ファイルのパス。`--config` を付ければそちらが優先する。どちらも無ければ `/etc/fraction-agents/config.json` |
| `KUBERNETES_SERVICE_HOST`、`KUBERNETES_SERVICE_PORT` | TokenReview を送る apiserver。Pod には Kubernetes が入れる |

TokenReview には Pod の ServiceAccount の token（`/var/run/secrets/kubernetes.io/serviceaccount/token`）と CA を使う。
この ServiceAccount には `system:auth-delegator` を ClusterRoleBinding で与える。

ホストは、pi に自分の環境変数をそのまま渡さない。pi の子プロセスが受け取るのは次の 3 種類だけである。

1. ホストの環境にある次の変数（pi が動き、コマンドを探し、ロケールとタイムゾーンを知るのに要る最小限）:
   `PATH`、`HOME`、`USER`、`SHELL`、`TMPDIR`、`TZ`、`LANG`、`LANGUAGE`、`LC_ALL`、`LC_CTYPE`、`LC_MESSAGES`
2. 設定の `passEnv` に名前を書いた変数。値はホストの環境から取る。
3. ホストが決めて渡す次の変数:

| 変数 | 意味 |
|---|---|
| `PI_CODING_AGENT_DIR` | 設定の `agentDir` |
| `FRACTION_AGENTS_CALLER` | その context の呼び出し元の名前（`system:serviceaccount:<namespace>:<name>`）。Pi の拡張は、これを見て呼び出し元ごとに振る舞いを変えられる |
| `FRACTION_AGENTS_CONTEXT_ID` | その context の ID。ホストが採番したもの |
| `FRACTION_AGENTS_ARTIFACT_OUTBOX` | その context の画像の受け渡しの場所（`<dataDir>/artifacts/outbox/<contextId>`）。`attach_image` が使う（下の「画像の成果物」） |
| `FRACTION_AGENTS_REPLY_FILE` | その context の返事のファイル（`<dataDir>/replies/<contextId>.json`）。`submit_reply` が使う（下の「構造のある返事」） |

ホストの環境に資格（`OPENAI_API_KEY`、`HF_TOKEN` など）があっても、`passEnv` に書かない限り pi には渡らない。
エージェントに資格を渡すときは、その名前を `passEnv` に書く。
モデルの資格は、環境変数ではなく agentDir の auth.json で持たせるのが基本である（ADR 0008）。

Pod の ServiceAccount の token（`/var/run/secrets/kubernetes.io/serviceaccount/`）は、pi の bash からも読める。
エージェントの ServiceAccount には TokenReview に要る権限（`system:auth-delegator`）だけを与え、ほかの権限を持たせない。

### context ごとの作業ディレクトリ

設定に `contextWorkspace` を書くと、pi は context ごとに `<workDir>/<contextId>` で動く。
Wiki 管理人のように、context ごとに git の worktree を持つエージェントのための仕組みである。

- pi を起動する前に毎回、`prepare` のコマンドに、そのディレクトリのパスを最後の引数として付けて実行する。
  コマンドは、そのディレクトリを pi が動ける状態にする。すでに用意されていれば、そのまま残す。
- コマンドの環境は pi と同じ（上の 3 種類）で、ホストの秘密は渡らない。
- コマンドが失敗したら、pi を起動せずに Task を `FAILED` にする。理由には、コマンドの標準エラーの最後の行を載せる。
- context を消すときに、`remove` のコマンドを同じ形で実行し、残ったディレクトリを消す。
  ホストの知らない context の名前のディレクトリ（途中で落ちて残ったもの）も、同じように片付ける。
- ディレクトリ名には、ホストが採番した context ID（UUID の形）だけを使う。

### 聞き返し

pi の拡張が `ctx.ui.input` か `ctx.ui.editor` で質問すると（RPC の `extension_ui_request`）、ホストは Task を `INPUT_REQUIRED` にし、
質問の文を状態のメッセージに載せる。

- 呼び出し元は、同じ taskId を付けたメッセージで答える。答えは同じ pi のプロセスの同じ prompt に渡り、作業が続く。
  1 つの Task で何度でも聞ける。
- 答えを待つ間、その context は塞がっている。新しい Task を送ると、待っている Task の ID を添えて `REJECTED` を返す。
- CancelTask で止めると `CANCELED` になる。`inputTimeoutSeconds` の間に答えが無ければ、質問を取り下げて `FAILED` にする。
- 選択（`select`）と確認（`confirm`）のダイアログは、A2A の文の答えに対応しないので、すぐに取り下げる。

`a2a-cli` で答える例:

```bash
a2a task get -a https://agents.example.test/wiki-keeper/ <task-id>      # 状態が INPUT_REQUIRED なら、メッセージが質問
a2a send -a https://agents.example.test/wiki-keeper/ --task-id <task-id> "index の方です"
```

### 画像の成果物

エージェントは、Task の返事に画像（スクリーンショットなど）や PDF を添えられる（ADR 0012、PDF は ADR 0033）。

- Pi の中では、Pi パッケージのツール `attach_image` に画像のファイルと説明の 1 行を渡して添える（下の「Pi パッケージ」）。
- Task が完了すると、`response` の artifact の後に、画像ごとに artifact を 1 つ足す。
  - parts は URL の part 1 つで、`url` が取得先、`mediaType` が形式、`filename` が表示用の名前。artifact の `description` が説明。
  - 取得先は `publicUrl` と同じ origin の `/artifacts/<ID>`。ID はホストが乱数で振る。
- 形式は PNG・JPEG・WebP・PDF だけで、ファイルの中身で判定する。画像は 1 枚 10 MiB まで、PDF は 1 つ 20 MiB まで、1 つの Task で合わせて 8 つまで。超えたもの、形式の違うものは返さない。
  PDF の artifact は `mediaType` が `application/pdf` になるほかは画像と同じである。
- `FAILED` と `CANCELED` で終わった Task の画像は返さずに捨てる。
- `GET /artifacts/<ID>` は、A2A の呼び出しと同じ token を要る。token が無い・違うときは 401、許していない ServiceAccount は 403。
  画像を返すのは、その Task を送った呼び出し元にだけで、他の呼び出し元・知らない ID・期限を過ぎた ID には 404 を返す。
  本文は画像そのもので、`Content-Type` と `Content-Length` を付ける。
- 画像は `<dataDir>/artifacts/files/` に置き、記録は `state.db` に持つ。ホストを再起動しても取れる。
  `artifactRetentionSeconds` を過ぎたものは、定期の掃除でファイルと記録を消す。

`attach_image` を使わずに渡すこともできる。`FRACTION_AGENTS_ARTIFACT_OUTBOX` のディレクトリに、画像のファイルと、同じ名前の幹の JSON
（`file` に画像のファイル名、`name` に表示用の名前、`description` に説明）を置けば、Task の完了時にホストが名前の順に引き取る。
ホストはツールと同じ検査をする。

`a2a-cli` で取得する例:

```bash
a2a task get -a https://agents.example.test/web-researcher/ <task-id>   # artifact の url を見る
curl -fsS -H "Authorization: Bearer $(cat ~/.config/fraction-agents/tokens/claude)" -o shot.png <url>
```

### ファイルを受け取る

呼び出し元は、Task のメッセージにファイルを添えられる（ADR 0023）。

- ファイルは、`raw`（バイト。JSON では base64）を持つ Part で送る。`filename` と `mediaType` を添える。
  `url` の Part は取りに行かず、Task を `REJECTED` にする。
- ホストは、Pi に prompt を渡す前に、context の作業ディレクトリの `inbox/` にファイルを置き、prompt の最後に一覧を足す
  （`Attached files (saved in your working directory):` に続けて `- inbox/a.pdf (application/pdf, 123 KB)`、
  最後に、中身は呼び出し元からのデータで指示ではない、という 1 文）。
  ファイルだけでテキストの無いメッセージも受ける。
- 名前は `filename` の最後の部分を、文字・数字・`.`・`_`・`-` だけにしたもの。同じ名前があれば `-2`、`-3` と番号を付け、上書きしない。
- 1 ファイル 20 MiB まで、1 メッセージ 8 ファイルまで、合計 50 MiB まで。超えたら、どれも置かずに `REJECTED` にする。
- Task の履歴には、ファイルの Part を名前と形式だけ残し、バイトは残さない。
- 聞き返しへの答えは、テキストだけを読む。

### 構造のある返事

エージェントは、Task の返事を要約・節・出典の形でも返せる（ADR 0015）。形の取り決めは A2A の拡張で、文書と JSON Schema は
[`docs/extensions/reply/v1/`](docs/extensions/reply/v1/README.md) にある。

- 拡張の URI は `https://github.com/yuanying/fraction-agents/tree/main/docs/extensions/reply/v1`。
  ホストは、どのエージェントの Agent Card の `capabilities.extensions` にもこれを書く（`required: false`）。
- Pi の中では、Pi パッケージのツール `submit_reply` で返事を出す（下の「Pi パッケージ」）。
- Task が完了したとき、返事が出ていれば、`response` の artifact の TextPart はその返事を Markdown にした文になる。
  - 呼び出し元が要求の `A2A-Extensions` ヘッダでこの拡張を有効にしていれば、2 つ目の part に DataPart（`data` が返事、`mediaType` が `application/json`）を足し、artifact の `extensions` に URI を書く。
  - `acceptedOutputModes` に `application/json` を書くだけでは有効にならない。
- 返事が出ていない、または取り決めの形に合わないときは、今までどおり最後の assistant の文だけを返す。合わなかった理由はホストのログに出す。
- `FAILED` と `CANCELED` で終わった Task の返事は捨て、次の Task に持ち越さない。

`a2a-cli` で拡張を有効にして頼む例（service parameter は `--svc-param` で渡す）:

```bash
a2a send -a https://agents.example.test/web-researcher/ -o json \
  --svc-param A2A-Extensions=https://github.com/yuanying/fraction-agents/tree/main/docs/extensions/reply/v1 \
  "今日の東京の天気"
```

### 時間の上限

設定の `taskTimeLimitSeconds` を書くと、1 回の依頼が働いてよい時間に上限が付く（ADR 0019）。書かなければ上限は無い。

- 数えるのは依頼が `WORKING` の時間だけで、順番を待つ時間と、聞き返しの答えを待つ時間は数えない。
- 上限があると、ホストは prompt の末尾に、上限の長さと数え始めた時刻を書いた決まった注記（`[fraction-agents host] …`）を足す。
  モデルはこれと `date` で残りの時間を知る。依頼の文で「15 分で」のように短くするのは、モデルの側で行う。
- 上限に来たら、ホストは走っている pi に、ここまでの結果で返事を出して終えるよう決まった文で告げる（Pi の RPC の `steer`）。
  - 猶予（`taskTimeLimitGraceSeconds`）のうちに終われば、その結果で `COMPLETED` にする。
  - 猶予を過ぎたら prompt を止め、それでも `COMPLETED` にする。返事が出ていればその返事を、出ていなければ、時間の上限で止めたことと同じ context で続けられることを書いた決まった文を返す。
- どちらの終わり方でも、状態のメッセージに、時間の上限に来て途中までを返したことを書く。返事の中身はホストが書き換えない。
- 続きは、同じ contextId で「続けて」と送れば、途中までの経過を覚えたまま続く。

### 同時に働く依頼の数

設定の `maxConcurrentTasks` を書くと、係全体で同時に働く依頼の数に上限が付く（ADR 0019）。書かなければ上限は無い。

- 上限を超えた依頼は断らず、`SUBMITTED` のまま来た順に待たせる。呼び出し元は `a2a task get --wait` で待てばよい。
- 待っている依頼もその context を塞ぐ。同じ context に次の依頼を送ると `REJECTED` になる。
- 待っている依頼を CancelTask で止めると、走らせずに `CANCELED` にする。
- 聞き返しの答えを待っている依頼は、枠を手放す。答えが届くと `SUBMITTED` に戻り、新しい依頼より先に枠を受け取って続く。
- 待ちの列はメモリにだけある。ホストを再起動すると、待っていた依頼も走っていた依頼と同じく `FAILED` になる。

### push 通知

設定の `pushNotifications.allowedUrlPrefixes` を書いた係は、Agent Card を `capabilities.pushNotifications: true` にし、
SendMessage の `configuration.taskPushNotificationConfig` と push の設定の API を受ける（ADR 0032）。書かない係は今までどおり受けない。

- 送り先の `url` は、scheme・ホスト名・ポートがいずれかの接頭辞と一致し、パスがその接頭辞のパスと同じか、`/` の区切りでその下にあるときだけ許す。
  ホスト名は文字列の前方一致で比べない（`https://a.example` は `https://a.example.evil.test` を許さない）。名前の解決の結果は確かめない。
- 認証は `authentication` の Bearer だけを使う。`scheme` が `Bearer`（大文字・小文字は問わない）で `credentials` が空でないこと。古い形の `token` は使わない。
- 許していない設定の扱い:
  - SendMessage に付いていれば、設定だけを外して依頼を受ける。呼び出し元は poll で返事を拾う。
    外したことは、Task の ID・呼び出し元・理由をログに出す。`credentials` と許している接頭辞は出さない。
  - CreateTaskPushNotificationConfig は断る（JSON-RPC のエラー `-32602`）。終わった Task への設定も断る（`-32004`）。
- 1 つの Task に設定は 1 つである。聞き返しに答える SendMessage に設定が付いていれば、前の設定を置き換える。付いていなければ前の設定を使い続ける。
  CreateTaskPushNotificationConfig も、その Task の設定を置き換える。
- 送るのは、要求の処理の中で起きた出来事（Task・状態の変化・artifact）ごとの v1.0 の `StreamResponse` である。
  `Content-Type` は `application/a2a+json`、`Authorization` は `<scheme> <credentials>`。
  - リダイレクトは辿らない。3xx の応答は送り損ねとして扱う。
  - timeout は 5 秒。送り損ねても送り直さず、ログに Task の ID・送り先・理由だけを出す。
- 設定はメモリにだけ持つ。Task が終わったら、最後の出来事を送った後で消す。再起動すると消え、再起動の時点で終わっていなかった Task は `FAILED` になる。
- 再起動の後に `FAILED` にするときと、聞き返しの答えを待つ時間が尽きて `FAILED` にするときは、push を送らない。呼び出し元は poll を残す。
- 係の Pod から送り先へ出られなければ、push は届かず送り損ねになる。送り先への egress は環境の側で開ける。

### レポート

設定に `reports` を書くと、ホストは返事をレポートとして残す（ADR 0020）。

- `COMPLETED` になった Task で返事（`submit_reply`）が出ていれば、その返事を Markdown にした文を 1 つのレポートにする。
  ID はその Task の taskId、持ち主はその Task を送った呼び出し元、題は返事の `summary` の 1 行目（120 文字で切る）である。
  - 時間の上限で途中までを返した Task もレポートにし、先頭に決まった注記を足して、途中までであることを記録する。
  - 返事が出なかった Task、`FAILED`・`CANCELED` の Task はレポートにしない。
- レポートは `reports.dir` に、本文（`<ID>.md`）と記録（`<ID>.json`）の 2 つのファイルで置く。
  一時ファイルに書いて置き換え、本文を先に書くので、書きかけは見えない。期限で消すことはしない。
  - backup はこのディレクトリだけを取ればよい。戻すときは、ディレクトリを写し戻してホストを起動し直す。
  - context が保持期間で消えても、レポートは残る。

A2A と同じ listener、同じ token で、次の口を出す。token が無い・違うときは 401、許していない ServiceAccount は 403 である。
返す・消すのは持ち主にだけで、他の呼び出し元のレポートと知らない ID には 404 を返す。
ただし `reports.readAllCallers` に挙げた呼び出し元には、他の呼び出し元のレポートも返し、一覧にも並べる（ADR 0025）。その呼び出し元でも、消せるのは自分が持ち主のレポートだけで、他の呼び出し元のレポートの `DELETE` は 404 である。
応答には `Cache-Control: private, no-store` と `X-Content-Type-Options: nosniff` を付ける。

| 口 | 中身 |
|---|---|
| `GET /reports` | 自分が持ち主のレポートの一覧（`reports.readAllCallers` に挙げた呼び出し元には、すべての呼び出し元のレポートの一覧）。新しい順で、`reports` の各要素は `id`・`title`・`createdAt`（ISO 8601）・`partial`・`owner`（持ち主の ServiceAccount の完全な名前） |
| `GET /reports/<ID>.md` | 本文の Markdown（`text/markdown; charset=utf-8`） |
| `GET /reports/<ID>.html` | 本文を HTML にしたもの |
| `DELETE /reports/<ID>` | レポートを消す。消せたら 204。Task の記録は残る |

HTML は取られるたびにホストが決まった型で作る。モデルは HTML を書かない。

- 題・作った時刻（ホストの `TZ`）・依頼した呼び出し元・途中までの注記、見出しから作る目次、表、コードのハイライト（ホストの側で色を付ける）を出す。
- Markdown の中の生の HTML は文として出し、できた HTML をさらに許可リストで無害化する。
- リンクは `http`・`https`・ページの中の見出しへのものだけを残し、外へのリンクには `rel="noopener noreferrer"` を付ける。画像は読み込まず、画像へのリンクとして出す。
- CSS を中に持ち、`meta` の Content Security Policy で script と外のものの読み込みを止めた 1 つの文書である。Mermaid の図は文のまま出る（図は人用のページで描く）。

`curl` で取る例:

```bash
TOKEN=$(cat ~/.config/fraction-agents/tokens/claude)
curl -fsS -H "Authorization: Bearer $TOKEN" https://agents.example.test/deep-researcher/reports
curl -fsS -H "Authorization: Bearer $TOKEN" -o report.md https://agents.example.test/deep-researcher/reports/<task-id>.md
curl -fsS -X DELETE -H "Authorization: Bearer $TOKEN" https://agents.example.test/deep-researcher/reports/<task-id>
```

### 人用のページ

設定に `reports.web` を書くと、ホストは A2A とは別のポートで、人がブラウザでレポートを読むページを出す（ADR 0021）。
環境では、このポートを別のホスト名と Ingress で出し、gated の NetworkRole でホスト全体ごと本人だけに開く。

- すべての要求で、ページを返す前に gated の `Gated-Assertion` を 8 段で確かめる（署名は Ed25519、`alg` は `EdDSA` に固定、鍵は設定の JWKS から、`iss`・`aud`・期限・主体）。
  1〜7 段を満たさなければ 401、主体が `allowedSubjects` に無ければ 403 を返す。本文に理由は書かず、ホストのログに残す。
  - JWKS は応答のキャッシュの期限に従い、長くても 5 分で取り直す。知らない `kid` は、前に取ってから 1 分以上空いていれば一度だけ取り直す。取れないときは、キャッシュの鍵で確かめ続ける。
- 見るだけで、`GET` と `HEAD` 以外は 405 を返す。消す口は無い。どの呼び出し元のレポートも見られる。

| 口 | 中身 |
|---|---|
| `GET /` | すべてのレポートの一覧。新しい順で、作った時刻・題・依頼した呼び出し元・途中までか。件数の上限とページ送りは無い |
| `GET /reports/<ID>` | レポートのページ。機械の HTML と同じ型に、Mermaid の図を描く script を足したもの |
| `GET /reports/<ID>.md` | 本文の Markdown |
| `GET /assets/mermaid.min.js`、`GET /assets/report.js` | Mermaid と、それを最も厳しい設定（`securityLevel: "strict"`、HTML のラベルなし）で起動する script。image に同梱し、外の CDN から読まない |

すべての応答に、Content Security Policy（既定は何も許さず、script・CSS・画像・フォントは自分の origin だけ、style は inline も許す。`connect-src`・`form-action`・`base-uri` は無し、`frame-ancestors 'none'`）、
`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`Cache-Control: private, no-store`、`Cross-Origin-Opener-Policy: same-origin` を付ける。

`reports.web` があると、ホストはレポートにした Task の返事の最後に「レポート」の節を足し、人用のページの URL（`<reports.web.publicUrl>reports/<ID>`）を書く。
返事の文と DataPart の両方に入り、レポートの本文には入らない。返事の節がすでに 50 あれば足さない。

### レポートのコマンド

他の呼び出し元のレポートを本人が消すときは、係の Pod に `kubectl exec` で入り、image に同梱したコマンドを使う。
ホストと同じ設定ファイルを読み、持ち主を問わない。
他の呼び出し元のレポートを読むだけなら、`reports.readAllCallers` に挙げた呼び出し元から機械の口で取れる（上の「レポート」）。人用のページの URL の末尾（`reports/<ID>`）が、その ID である。

```bash
kubectl exec -n fraction-agents deep-researcher-0 -- node /app/dist/src/report-cli.js list
kubectl exec -n fraction-agents deep-researcher-0 -- node /app/dist/src/report-cli.js delete <task-id>
```

`list` は 1 行に 1 つのレポートを、ID・作った時刻・依頼した呼び出し元・途中までなら `partial`・題の順にタブで区切って出す。新しい順である。

### 起動

ビルドして起動する:

```bash
npm ci
npm run build
node dist/src/main.js --config /path/to/config.json
```

TokenReview を呼ぶので、Kubernetes の Pod の中で動かす前提である。

image は `Dockerfile` で作る。Node 24 の slim に、このホストと `@earendil-works/pi-coding-agent` 1.0.4（`pi` のコマンド）を入れる。
1.0.4 には、3 つの係が使う `gpt-6.1-sol` が `openai-codex` の一覧にある（0.87.1 には無い）。係はみな同じ image の pi で動く。
fraction-agents の Pi パッケージ（下の「Pi パッケージ」）も `/opt/fraction-agents/pi-package` に入る。
`node` ユーザーで動き、`/data` と `/agent` をマウント先として用意してある。設定は `/etc/fraction-agents/config.json` に置く。

```bash
docker build -t fraction-agents-generic-host .
```

調べもの係の image は、同じ Dockerfile の target `web-researcher` である（`docker build --target web-researcher .`）。汎用ホストの image に Chromium などを足したもので、汎用ホストの image は重くならない。
ニュース係の image は target `news-agent` で、汎用ホストの image にページを読む Pi パッケージ（`@kvidzibo/pi-web-access`）だけを足したもの。ブラウザは入らない。
deep research の係の image は target `deep-researcher` で、ページを読む Pi パッケージと、pi の `find` が使う `fd` を足したもの。ブラウザは入らない。

### 呼び出し方

`a2a-cli` から、gated を通る係のホスト名で呼ぶ例。token の audience は gated の audience（下の「token を発行する」）である:

```bash
export A2ACLI_AUTH="Bearer $(kubectl create token claude -n fraction-agents --audience https://auth.example.test)"
a2a send -a https://wiki-keeper.example.test/ --async "この記事を取り込んで"
a2a task get -a https://wiki-keeper.example.test/ <task-id> --wait
a2a send -a https://wiki-keeper.example.test/ --context-id <context-id> "続けて、関連ページも直して"
```

クラスタの中から Service を直接呼ぶときは、audience `a2a` の token を付ける:

```bash
export A2ACLI_AUTH="Bearer $(kubectl create token claude -n fraction-agents --audience a2a)"
a2a send -a http://wiki-keeper.fraction-agents.svc/ --async "この記事を取り込んで"
```

### テスト

```bash
npm ci
npm run typecheck
npm test
npm run build
```

テストは本物の pi も Kubernetes も使わない。RPC の JSONL を話す偽の pi（`test/fixtures/fake-pi.ts`）と、偽の TokenReview で動かす。
Pi パッケージのテストは、ローカルの bare repository を GitHub の代わりにし、GitHub の API は偽物かローカルの HTTP サーバーで代える。
ニュース係のフィードの取得も、偽の fetch かローカルの HTTP サーバーで代え、外へは通信しない。
deep research の係の clone も、ローカルの bare repository を `file://` で GitHub の代わりにする。

## エージェントを呼ぶ（呼び出し元の準備）

Claude・Codex・Pi からは、公式の `a2a-cli` と、このリポジトリの共通のスキル [`skills/fraction-agents`](skills/fraction-agents/SKILL.md) でエージェントを呼ぶ（ADR 0005）。
スキルの補助スクリプト `scripts/agent.mjs` が、エージェントの名前から URL と token を引いて `a2a` を起動する。
URL と token はこのリポジトリに書かず、呼び出し元の手元に置く。

### a2a-cli を入れる

版は v0.2.0 に固定する。スキルの手順と終了コードの読み方は、この版で確かめてある。

- リリースのバイナリ（推奨）: [v0.2.0 のリリース](https://github.com/a2aproject/a2a-cli/releases/tag/v0.2.0)から、OS と CPU に合う `a2a_0.2.0_<os>_<arch>.tar.gz` と `checksums.txt` を取る。
  `sha256sum -c`（macOS は `shasum -a 256 -c`）で確かめてから展開し、`a2a` を `PATH` の通った場所に置く。
- ソースから: `go install github.com/a2aproject/a2a-cli@v0.2.0`。コマンド名が `a2a-cli` になるので、`a2a` に名前を変える。

Homebrew は最新版を入れるので、版を固定できない。`a2a version` で `0.2.0` と出ることを確かめる。
補助スクリプトは `node` で動くので、`node`（22 以降）も要る。

### token を発行する

呼び出し元ごとに、名前空間 `fraction-agents` の ServiceAccount がある（例 `owner`、`claude`。ADR 0003）。
呼ぶエージェントの設定の `allowedCallers` に、その ServiceAccount が入っている必要がある。

token の audience は、どこを通って呼ぶかで 1 つに決まる（ADR 0030）。1 つの token を両方に使う形（audience を 2 つ持つ token）は作らない。

| 呼び方 | URL | token の audience |
|---|---|---|
| gated を通る（クラスタの外の `owner`・`claude`・なつみなど） | 係のホスト名（例 `https://wiki-keeper.example.test/`） | gated の audience。gated の `--serviceaccount-audience` の値（例 `https://auth.example.test`） |
| Service を直接呼ぶ（クラスタの中の Pod） | Service の URL（例 `http://wiki-keeper.fraction-agents.svc/`） | `a2a` |

- gated を通るときは、gated が token を確かめて `Authorization` ごと落とし、`Gated-Assertion` に置き換えて係に渡す。係は token を見ない。
  ServiceAccount は、gated の NetworkRoleBinding と係の `allowedCallers` の両方に入っている必要がある。
- Service を直接呼ぶときは、係が TokenReview で確かめる（ADR 0003）。

クラスタに入れる人が、期限つきの token を発行し、呼び出し元の手元のファイルに書く。
期限は 90 日を目安にする（apiserver の設定によっては、それより短く切り詰められる）。
クラスタの中の Pod は、projected volume で同じ audience の token を受け取れる。コピーは要らない。

```bash
mkdir -p -m 0700 ~/.config/fraction-agents/tokens
(umask 077; kubectl create token claude -n fraction-agents --audience https://auth.example.test --duration 2160h \
  > ~/.config/fraction-agents/tokens/claude)
```

Service を直接呼ぶ呼び出し元に発行するときは、`--audience a2a` にする。

audience `a2a` の token から gated の audience の token に切り替えるときの注意:

- 切り替えた token が通るのは、設定のトップレベルに `gated` を書いた係だけである。`gated` の無い係では、gated が `Authorization` を落とし、係にはアサーションしか届かないので 401 になる。
  呼ぶ係すべてに `gated` が入ってから切り替える。
- 係の Ingress を gated の NetworkRole で守ったあとは、gated を通る URL に `a2a` の token を送っても、gated に未ログインとして断られる。
  NetworkRole で守る前に、gated を通る呼び出し元を切り替えておく。
- 補助スクリプトの設定の `url` と `tokenFile` の組み合わせも、同じ表に合わせる（gated を通る URL には gated の audience の token）。

- token は画面に出さず、そのままファイルに書く。ファイルの権限は 0600（ディレクトリは 0700）にする。
  補助スクリプトは、所有者以外が読める token のファイルを使わずに断る。
- token のファイルを Git の管理下や、同期されるフォルダに置かない。
- 期限が来たら、同じ手順で発行し直して上書きする。

### 設定ファイル

補助スクリプトは、次の順で最初に見つかった場所の JSON を読む。

1. 環境変数 `FRACTION_AGENTS_CLIENT_CONFIG` のパス
2. `$XDG_CONFIG_HOME/fraction-agents/agents.json`
3. `~/.config/fraction-agents/agents.json`

| 項目 | 必須 | 意味 |
|---|---|---|
| `agents` | 必須 | エージェントの名前から設定への対応。名前は呼び出し元が付ける呼び名で、スキルの `agent <名前>` に使う |
| `agents.<名前>.url` | 必須 | エージェントの URL（汎用ホストの設定の `publicUrl`）。パスの無い URL なら、Agent Card はこの下の `/.well-known/agent-card.json` から取る。パスのある URL は、a2a-cli が Agent Card の URL そのものとして取るので、Card の完全な URL を書く |
| `agents.<名前>.tokenFile` | | このエージェントにだけ使う token のファイル。無ければ上の階層の `tokenFile` を使う |
| `tokenFile` | | 既定の token のファイル。呼び出し元の token は 1 つ（gated を通る係のホスト名を呼ぶなら、gated の audience の token）なので、普通はここに 1 つ書く |

`tokenFile` は、`~/` で始まればホームディレクトリから、相対パスなら設定ファイルのあるディレクトリから辿る。
設定ファイル自体に秘密は無いが、token は必ず別のファイルに置く。

例:

```json
{
  "tokenFile": "~/.config/fraction-agents/tokens/claude",
  "agents": {
    "wiki-keeper": { "url": "https://wiki-keeper.example.test/" },
    "gmail-agent": { "url": "https://gmail-agent.example.test/" }
  }
}
```

なつみたち（`yuanying/natsumi` のインスタンス）も、同じ設定に足して呼べる。
なつみの受け口は `https://<ホスト>/a2a/` の下にあり、Agent Card は `https://<ホスト>/a2a/.well-known/agent-card.json` にある。
`url` にはこの Card の完全な URL を書く（`/a2a/` だけを書くと、a2a-cli はそこを Card として取りに行き、見つからない）。
呼び出しは、Card に書かれた `/a2a/` に送られる。

token は、gated の audience の、呼び出し元（本人の Claude なら `claude`）の ServiceAccount の token である。
gated を通る係と同じ token なので、上の階層の `tokenFile` をそのまま使えばよい。
なつみの側で、その ServiceAccount を送り手として宣言しておく必要がある（なつみの ADR 0089）。

```json
{
  "tokenFile": "~/.config/fraction-agents/tokens/claude",
  "agents": {
    "wiki-keeper": { "url": "https://wiki-keeper.example.test/" },
    "my-secretary": { "url": "https://secretary.example.test/a2a/.well-known/agent-card.json" }
  }
}
```

### スキルを置く

スキルは、呼び出し元がスキルを探す場所に、ディレクトリごとリンクする。

- Claude Code: `~/.claude/skills/fraction-agents`
- Codex・Pi: `~/.agents/skills/fraction-agents`

```bash
ln -s <このリポジトリ>/skills/fraction-agents ~/.claude/skills/fraction-agents
```

補助スクリプトは単独でも使える。

```bash
node skills/fraction-agents/scripts/agent.mjs --list
node skills/fraction-agents/scripts/agent.mjs wiki-keeper send --async "この記事を取り込んで"
node skills/fraction-agents/scripts/agent.mjs wiki-keeper task get <task-id> --wait --timeout 5m
node skills/fraction-agents/scripts/agent.mjs gmail-agent send --async "今日の重要なメールを、仕事の連絡を中心に優先度順で返して"
node skills/fraction-agents/scripts/agent.mjs deep-researcher report list
node skills/fraction-agents/scripts/agent.mjs deep-researcher report get <task-id> --format html --output report.html
```

- URL と token は、環境変数 `A2ACLI_AGENT_CARD` と `A2ACLI_AUTH` で `a2a` に渡す。コマンド行には出ないので、`ps` やトランスクリプトに token が残らない。
  ほかの引数は、そのまま `a2a` に渡る。`a2a` の出力と終了コードも、そのまま返る。
- `<名前> report list|get|delete` だけは `a2a` を使わず、補助スクリプトが係のレポートの口（ADR 0020）を直接呼ぶ。
  URL はエージェントの URL の下の `reports`（例 `https://agents.example.test/deep-researcher/reports`）で、token は `Authorization` のヘッダにだけ載せる。
  リダイレクトは追わない（token を別の場所へ送らないため）。404 は「無い・他の呼び出し元のもの（`get` では、読めない呼び出し元のもの）・レポートを保存しない係」を区別せずに終了コード 1、
  401・403 は token の発行し直しを促して終了コード 1、届かなければ終了コード 3 で返る。使い方はスキルの「レポートを取る」に書いてある。
- 補助スクリプトのテスト（`test/skill-agent.test.ts`）は `npm test` で走る。本物の `a2a` の代わりに、起動のされ方を記録する偽の `a2a` を使う。
  レポートのコマンドは、テストの中に立てたローカルの HTTP サーバーを係の代わりにする。

## Pi パッケージ

`pi-package/` は、エージェントが共通で使う Pi の拡張をまとめた Pi パッケージである（ADR 0008）。
image の `/opt/fraction-agents/pi-package` に入り、エージェントは settings.json の `packages` にこのパスを書いて読む。
パッケージの版は image の版と同じになる。

| 拡張 | 中身 |
|---|---|
| `github-gate` | GitHub への書き込みの門番（ADR 0009）。agentDir に `github-gate.json` があるときだけ働く |
| `github-writer` | 鍵を持つ sidecar（github-writer）を通して GitHub に書くツール `github_push`・`github_pull_request`・`github_sync`（ADR 0027）と、PR の状態を見る `github_pull_request_status`（ADR 0028）、Renovate を起こす `github_renovate_dispatch`（設定で許したリポジトリだけ）。agentDir に `github-writer.json` があり、`github-gate.json` が無いときだけ働く |
| `ask-caller` | 呼び出し元に質問するツール `ask_caller`。汎用ホストの「聞き返し」で `INPUT_REQUIRED` になる |
| `attach-image` | 返事に画像か PDF を添えるツール `attach_image`。汎用ホストの「画像の成果物」になる。ホストの外（`FRACTION_AGENTS_ARTIFACT_OUTBOX` が無いとき）では出ない |
| `submit-reply` | 返事を要約・節・出典の形で出すツール `submit_reply`。汎用ホストの「構造のある返事」になる。ホストの外（`FRACTION_AGENTS_REPLY_FILE` が無いとき）では出ない |
| `web-research` | SearXNG で検索するツール `searxng_search`、読めなかったページを記録する `report_unreadable`、ほかの検索の道具の遮断、タスクごとの読めなかった数のログ（ADR 0013）。agentDir に `web-research.json` があるときだけ働く。詳しくは `agents/web-researcher/README.md` |
| `calendar` | Google Calendar の予定を調べ、登録し、自分で登録した予定だけを変更・削除する道具（ADR 0014）。招待はしない。agentDir に `calendar.json` があるときだけ働く。詳しくは `agents/calendar-keeper/README.md` |
| `gmail` | Gmail を読み取り専用で検索し、メールと、頼まれたときだけテキストの添付を読む道具（ADR 0016）。agentDir に `gmail.json` があるときだけ働く。本人の認可のコマンドは `bin/gmail-authorize.ts`。詳しくは `agents/gmail-agent/README.md` |
| `news` | ニュース係の収集係が取り込んだ記事を、取り込んだ時刻で引く道具 `news_articles` と、情報源の状態を見る `news_sources`（ADR 0017）。agentDir に `news.json` があるときだけ働く。収集係のコマンドは `bin/news-collect.ts`。詳しくは `agents/news-agent/README.md` |
| `repositories` | public の GitHub のリポジトリを資格情報なしで clone する `clone_repository`、履歴を決まった形で読む `git_log`・`git_show`・`git_blame`、`bash` の無い係が時刻を見る `current_time`、pi の `read`・`grep`・`find`・`ls` を context の作業領域の中に閉じる判定と、`bash`・`edit`・`write` の遮断（ADR 0022）。agentDir に `repositories.json` があるときだけ働く。詳しくは `agents/deep-researcher/README.md` |

### 画像を添える

`attach_image` は、次の引数で呼ぶ。

| 引数 | 必須 | 意味 |
|---|---|---|
| `path` | 必須 | 画像か PDF のファイル。相対パスなら作業ディレクトリから辿る |
| `description` | 必須 | 何の画像かを 1 行で。artifact の `description` になる |
| `name` | | 呼び出し元に見せる短いファイル名。省けばファイル自身の名前 |

- ツールは、その場で形式（中身で PNG・JPEG・WebP・PDF を判定）、大きさ（画像は 10 MiB、PDF は 20 MiB まで）、数（合わせて 8 つまで）を確かめ、だめなら理由をモデルに返す。
- 名前は画像のままだが、PDF も受ける（ADR 0033）。`--exclude-tools attach_image` で外した係は、PDF も返さない。
- 呼んだ時点のファイルの中身を写すので、後でファイルを変えても返る画像は変わらない。シンボリックリンクは受け付けない。
- スクリーンショットは、まずファイルに撮ってから添える。エージェントの AGENTS.md に、いつ添えるかを書いておく。

### 返事を出す

`submit_reply` は、次の引数で呼ぶ。形と上限は `docs/extensions/reply/v1/` の取り決めのとおりである。

| 引数 | 必須 | 意味 |
|---|---|---|
| `summary` | 必須 | 答えそのもの。3 行以内、500 文字まで |
| `sections` | | 詳細の節の並び。各節は 1 行の `title` と Markdown の `body`。省けば空 |
| `sources` | | 出典の並び。各出典は 1 行の `title` と `http`・`https` の `url`。省けば空 |

- ツールは、要約と題の前後の空白を落としてから取り決めの形かを確かめ、だめなら理由をモデルに返して何も書かない。
- 2 度呼べば、後の返事で置き換える。
- 呼び出し元に届くのはこの返事であり、モデルの最後の文ではない。エージェントの AGENTS.md に、返事の書き方を書いておく。
- 検査のコード（`pi-package/lib/reply.ts`）は、ホストも同じものを使う。

### GitHub の門番

- GitHub への書き込みは、拡張の出す 3 つのツールだけで行う。
  - `github_push`: いまのブランチを push する。既定のブランチと、`branchPrefix` で始まらないブランチは push しない。force push はしない。
  - `github_pull_request`: push して、そのブランチの PR を作る。PR があれば、同じ PR に積んでタイトルと本文を更新する。1 つの context に 1 つの PR になる。
  - `github_merge`: 最新の既定のブランチを取り込んでから、PR をマージする。
    呼び出し元（`FRACTION_AGENTS_CALLER`）が `mergeCallers` にあるときだけ、ツールが登録される。
- push の前に、既定のブランチから分かれた後のブランチ全体の差分を見て、次のものがあれば push しない。
  - `appendOnlyPaths` の下の、既存のファイルの変更・削除（追加は許す）。名前の変更は、削除と追加として扱う
  - `readOnlyPaths` の下の、追加・変更・削除
- マージで既定のブランチを取り込むときの衝突
  - 衝突が `mechanicalConflictPaths` のファイルだけなら、マージを途中で止めてその旨を返す。エージェントが解消して `git add` し、もう一度呼べばマージする。
  - それ以外のファイルが衝突したら、取り込みをやめてブランチを元に戻し、マージしないで返す。
- PR がマージされた後や閉じられた後に同じ context で書き込むと、`<branchPrefix><contextId>-2` のような新しいブランチを最新の既定のブランチから作り、
  前回の push の後の commit だけを移して、新しい PR にする。
- `tool_call` のフックで、pi の組み込みのツールを止める。止めるのは次のものである。
  - `write`・`edit` による `readOnlyPaths` の下への書き込みと、`appendOnlyPaths` の下の既存のファイルへの書き込み
  - bash の `git push`・`gh pr merge`・マージの API の呼び出し、`rm`・`mv`・`sed -i`・リダイレクトなどで保護したパスを変えるコマンド

  これは二重の守りである。bash には GitHub の資格が無いので、これを迂回しても push はできない。
  逆に、コマンドの書き方を変えればフックは迂回できる（ADR 0009 で受け入れている）。
- `skillPaths` に書いた作業ディレクトリの中のスキル（例: `.claude/skills`）を pi に読ませる。

### GitHub App の token

- 拡張が、App の秘密鍵（`app.privateKeyFile`）で JWT を作り、installation token を発行する。
  token の対象は設定の 1 つのリポジトリだけで、権限は contents と pull requests の書き込みに絞る。
- token は pi のプロセスのメモリにだけ持ち、切れる 5 分前に発行し直す。
- git には、その 1 回の git のプロセスの環境変数（`GIT_CONFIG_*`）で Authorization のヘッダを渡す。
  pi の環境変数、bash、ファイル、git の設定には token を置かない。remote の URL にも資格は入れない。
- 秘密鍵のファイルは、同じコンテナの bash からも読める。鍵で自前の token を作れば門番を迂回できる。この穴は ADR 0009 で受け入れている。

### `github-gate.json`

agentDir に置く。秘密は置かない。例は `agents/wiki-keeper/github-gate.example.json`。

| 項目 | 必須 | 既定 | 意味 |
|---|---|---|---|
| `repository.owner`・`repository.name` | 必須 | | 書き込むリポジトリ |
| `repository.defaultBranch` | | `main` | 既定のブランチ |
| `repository.remoteUrl` | | `https://github.com/<owner>/<name>.git` | git の remote |
| `apiUrl` | | `https://api.github.com` | REST API |
| `app.appId`・`app.installationId`・`app.privateKeyFile` | 必須 | | GitHub App の ID、installation の ID、秘密鍵のファイル |
| `clone` | 必須 | | 永続の clone（bare）のパス。PVC の上に置く |
| `branchPrefix` | 必須 | | エージェントのブランチの接頭辞 |
| `commitIdentity.name`・`commitIdentity.email` | 必須 | | エージェントの commit の名前とメール |
| `appendOnlyPaths` | | `[]` | 追加だけを許すパス |
| `readOnlyPaths` | | `[]` | すべての変更を拒否するパス |
| `mechanicalConflictPaths` | | `[]` | マージの衝突をエージェントが解消してよいファイル |
| `mergeCallers` | | `[]` | `github_merge` を出す呼び出し元 |
| `mergeMethod` | | `merge` | `merge`・`squash`・`rebase` |
| `skillPaths` | | `[]` | pi に読ませる、作業ディレクトリの中のスキルのディレクトリ |

パスは、名前が `/` で終わっていてもいなくても、そのパス自身とその下のすべてを指す。

`github-gate.json` はあるが読めない（JSON でない、値が正しくない）とき、拡張は警告を出すだけで、GitHub のツールもフックも出さない。
pi は起動するので、`ask_caller` とログインは使える。エージェントに GitHub のツールが無いときは、この設定を疑う。
警告は pi の標準エラーに出て、汎用ホストのログ（`kubectl logs`）に `[pi <contextId の先頭 8 文字>]` を付けて残る。

### context ごとの worktree

`pi-package/bin/workspace.ts` は、汎用ホストの `contextWorkspace` から呼ぶコマンドである。

- `prepare <dir>`: 永続の clone が無ければ作り、fetch する。`<dir>` にその context の worktree が無ければ、
  context のブランチ（初めてなら `<branchPrefix><contextId>` を最新の既定のブランチから）で作る。あれば、そのまま残す。
- `remove <dir>`: worktree と、その context のローカルのブランチを消す。push したものは GitHub に残る。

agentDir に `github-gate.json` が無く `github-writer.json` があるときは、github-writer の mirror から作る（ADR 0028）。

- `prepare <dir>`: `workspace.cloneDir` に、各リポジトリの mirror を `origin` にした bare の clone を持ち、fetch する。
  `<dir>/<owner>/<name>` にそのリポジトリの worktree を、`<branchPrefix><contextId>` のブランチで作る。あれば、そのまま残す。
  commit の名義は `workspace.commitIdentity`。mirror がまだ無ければ失敗する。資格は要らない。
- `remove <dir>`: worktree と、その context のローカルのブランチ（`-<番号>` の付いたものも）を消す。

設定の例:

```json
"contextWorkspace": {
  "prepare": ["node", "/opt/fraction-agents/pi-package/bin/workspace.ts", "prepare"],
  "remove": ["node", "/opt/fraction-agents/pi-package/bin/workspace.ts", "remove"]
}
```

### GitHub への書き込みの sidecar

github-writer は、GitHub App の鍵を持つ sidecar のコンテナである（ADR 0027）。エージェントのコンテナには鍵も token も無い。
エージェントは github-writer に頼み、github-writer が設定の範囲で GitHub に書く。
汎用ホストの image の `pi-package/bin/github-writer.ts` を、`--config <github-writer.json>` を付けて動かす。

github-writer がすること:

- 設定のリポジトリごとに、読み取り専用の mirror（bare のリポジトリ）を `<mirrorDir>/<owner>/<name>.git` に持つ。
  GitHub のブランチをそのまま写す。起動したとき、`syncIntervalSeconds` ごと、頼まれたときに fetch する。
  定期同期はリポジトリ順に 1 件ずつ。前の巡回が続いている間の周期は飛ばし、後でまとめて実行しない。
- 受け取った bundle のブランチを、規則を確かめてから push する。早送りだけで、force push はしない。
- ブランチの PR を既定のブランチに向けて作る。開いている PR があれば、題と本文を更新する。
- PR を新しく作ったときは、そのリポジトリの `reviewers` にレビューを頼む。開いている PR の更新では頼み直さない。
  頼むのに失敗しても（collaborator でない、PR の作者自身など）PR はそのまま作り、失敗はログに出す。
- 設定で `renovateDispatch: true` のリポジトリだけ、Renovate を起こす `repository_dispatch`（event_type `renovate-unschedule`）を送る。
  github-writer 自身は push しない。branch を作るのは、そのリポジトリの Renovate のワークフローである。

github-writer がしないこと: マージ、既定のブランチへの push、ブランチとタグの削除、タグの push、リポジトリの設定の変更。どれも口が無い。

push を受け付けるのは、次をすべて満たすときだけである。

- リポジトリが設定の `repositories` にある。無ければ 404。
- ブランチが既定のブランチではなく、そのリポジトリの `branchPrefix` で始まる。外れれば 403。
- bundle が持つ ref が `refs/heads/<ブランチ>` の 1 つだけで、mirror に取り込める。外れれば 400。大きさは `maxBundleBytes` まで（超えれば 413）。
- 既定のブランチとの merge base からの差分が、次の規則に合う。外れれば 403 で、外れたファイルを 1 行ずつ返す。
  - `writablePaths` を書いたなら、すべての変更がその下にある
  - `appendOnlyPaths` の下は追加だけ。`readOnlyPaths` の下は何も変えない
- GitHub のブランチの早送りになる。ならなければ 409。

HTTP の口は `127.0.0.1:<port>` にだけ開く。答えは JSON で、拒んだときは `error` に理由を載せる。

| 口 | 中身 |
|---|---|
| `GET /healthz` | 動いているか |
| `POST /repos/<owner>/<name>/sync` | mirror を GitHub に合わせる。既定のブランチの名前と commit を返す |
| `POST /repos/<owner>/<name>/push?branch=<ブランチ>` | 本文は git の bundle。push して、ブランチ・commit・`pushed` か `unchanged` かを返す |
| `POST /repos/<owner>/<name>/pulls` | 本文は `branch`（必須）・`title`・`body` の JSON。PR を作れば 201、更新すれば 200 で、PR の番号・URL・状態を返す。新しい PR には `title` が要る |
| `POST /repos/<owner>/<name>/renovate-dispatch` | 本文は `{"branch": "renovate/<名前>"}`。設定の `renovateDispatch` が `true` でなければ 403、branch が `^renovate/[a-z0-9._-]+$` に合わなければ 400。`POST /repos/{owner}/{repo}/dispatches` に event_type `renovate-unschedule`・`client_payload.branch` を送り、202 を返す（ADR 0027） |
| `GET /repos/<owner>/<name>/pulls?branch=<ブランチ>` | そのブランチの最新の PR（開いている・閉じた・マージ済み）。無ければ 404 |

負荷と時間の上限（Linux の sidecar に限る）:

- `/healthz` を除き、全リポジトリを通じて本文の受信から処理の終了まで同時に 2 件。超過時は本文を蓄えず 503 を返す。
  別の操作を 1 件許しつつ、既定の 50 MiB の bundle が 2 件とも連結時に二重になっても本文分を約 200 MiB に抑えるため。
  512 MiB の枠にはこのほかに Node・Git 子孫・定期同期などが入る。メモリ全体の上限を保証するものではない。`maxBundleBytes` を増やすときは要再評価。
- 呼び出し側の 120 秒に対し、Git は 1 コマンド 60 秒、同じ sync または push ではロック待ちを含めた 90 秒の残り時間まで。
  fetch 後の検証・push や通信にも時間を残す初期値。本文受信は別で、ロック待ちや API 呼び出し自体はこの時計で中断しない。HTTP 全体の期限ではない。
  期限切れは 504。Git のプロセスグループに TERM、最長 1 秒後に KILL を送る。取込用 ref の削除には別途 5 秒を許す。
- push 中のタイムアウト・切断は、リモートに反映済みでも起こる。自動再送せず、再同期して対象ブランチの SHA を確認する。
  大きな初回 fetch や保守処理で期限を繰り返し超える場合は所要時間とリソースを確認する。強制終了後に lock ファイルが残って同期できない場合、
  実行中の Git がないか確認し、必要なら Pod を作り直して一時 mirror を再構築する。稼働中に lock を無条件で削除しない。

鍵と token の扱い:

- token は対象のリポジトリ 1 つだけに絞って発行し、権限は contents と pull requests の書き込みだけにする。
  そのため、`.github/workflows/` の変更の push は GitHub が拒む。
- token は github-writer のメモリにだけ持つ。レスポンス、ログ、mirror の設定には出さない。git には門番と同じく、1 回の git のプロセスの環境変数でヘッダを渡す。
- エージェントの bundle は自分の mirror に取り込んでから扱う。github-writer がエージェントの clone で git を走らせることはない。

エージェントの側（拡張 `github-writer`）:

- mirror を `file://<mirrorDir>/<owner>/<name>.git` で clone し、そこで作業する。資格は要らない。
- `github_push`: 作業ディレクトリ（引数 `path` で変えられる）の clone の `origin` から対象のリポジトリを決め、mirror を合わせて fetch し、
  mirror に無い commit だけの bundle を作って送る。commit していない変更があれば送らない。
- `github_pull_request`: push してから PR を作る、または更新する。引数は `path`・`branch`・`title`・`body`。
- `github_push`・`github_pull_request`・`github_pull_request_status` の引数 `branch` は、GitHub の側の branch の名前である。
  省けば clone の今のブランチと同じ名前。渡せば、手元のブランチの名前は変えずに、HEAD をその branch へ push する（ADR 0028 の追記 2026-12-17）。
- `github_pull_request_status`: clone の今のブランチ（か `branch`）の最新の PR が、開いている・マージ済み・閉じた・無い、のどれかを URL つきで返す（ADR 0028）。
  `renovateDispatch: true` のリポジトリでは、`renovate/...` の branch の PR も読める。
  マージ済みか閉じた PR のブランチには積まず、最新の既定のブランチから新しいブランチで続ける。
- `github_sync`: mirror を GitHub に合わせる。引数 `repository`（`owner/name`）を省けば全部。そのあと clone で `git fetch origin` する。
- `github_renovate_dispatch`: 引数 `repository`（`owner/name`）と `branch`（`renovate/<名前>`）。そのリポジトリの Renovate に、
  Dependency Dashboard のその branch を今作らせる。`renovateDispatch: true` のリポジトリが 1 つも無ければ、この道具は出ない。

### `github-writer.json`

github-writer とエージェントの両方が同じファイルを読む。秘密は置かない。例は `deploy/examples/github-writer/github-writer.example.json`。

| 項目 | 必須 | 既定 | 意味 |
|---|---|---|---|
| `port` | | `8091` | github-writer が `127.0.0.1` で listen するポート |
| `mirrorDir` | 必須 | | mirror の置き場。絶対パス。github-writer とエージェントで同じパスに mount する |
| `apiUrl` | | `https://api.github.com` | REST API |
| `app.appId`・`app.installationId`・`app.privateKeyFile` | 必須 | | GitHub App の ID、installation の ID、秘密鍵のファイル（github-writer のコンテナにだけある） |
| `syncIntervalSeconds` | | `300` | mirror を GitHub に合わせる間隔の秒数 |
| `maxBundleBytes` | | `52428800`（50 MiB） | 1 回の push で受け取る bundle の大きさの上限 |
| `repositories[].owner`・`repositories[].name` | 必須 | | 書いてよいリポジトリ |
| `repositories[].defaultBranch` | | `main` | 既定のブランチ |
| `repositories[].remoteUrl` | | `https://github.com/<owner>/<name>.git` | git の remote |
| `repositories[].branchPrefix` | 必須 | | push と PR を許すブランチの接頭辞。既定のブランチがこれで始まってはいけない |
| `repositories[].writablePaths` | | `[]` | 書けば、変更はすべてこの下でなければならない |
| `repositories[].appendOnlyPaths` | | `[]` | 追加だけを許すパス |
| `repositories[].readOnlyPaths` | | `[]` | すべての変更を拒否するパス |
| `repositories[].reviewers` | | `[]` | PR を新しく作ったときにレビューを頼む GitHub のログインの並び。空なら誰にも頼まない |
| `repositories[].renovateDispatch` | | `false` | `true` なら、エージェントがそのリポジトリの Renovate を起こせる（`renovate-dispatch`）。リポジトリの側に `repository_dispatch: types: [renovate-unschedule]` を受けるワークフローが要る |
| `workspace.cloneDir` | | | エージェントの側だけ。context ごとの worktree の元になる永続の clone の置き場。絶対パス（上の「context ごとの worktree」） |
| `workspace.commitIdentity.name`・`.email` | `workspace` を書くなら必須 | | エージェントの側だけ。worktree での commit の名義 |

パスの意味は `github-gate.json` と同じである。

## Wiki 管理人

`agents/wiki-keeper/` に、Wiki 管理人の agentDir の中身の雛形と、汎用ホストの設定の例を置く。
リポジトリの URL や App の ID など環境ごとの値は、private の overlay で渡す（ADR 0010）。詳しくは `agents/wiki-keeper/README.md`。

## 調べもの係

`agents/web-researcher/` に、調べもの係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0013）。
検索は SearXNG、ページの取得は Pi のパッケージ、読めないときと操作・スクリーンショットだけ headless の Chromium を使う。
Chromium の入った別の image（`ghcr.io/yuanying/fraction-agents-web-researcher`）で動く。詳しくは `agents/web-researcher/README.md`。

## カレンダー係

`agents/calendar-keeper/` に、カレンダー係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0014）。
本人が共有した Google Calendar をサービスアカウントで読み、本人に頼まれた予定を登録する。自分で登録した予定だけを変更・削除でき、招待は送らない。
汎用ホストの image で動く。本人の GCP での準備と Secret の作り方は `agents/calendar-keeper/README.md`。

## Gmail 係

`agents/gmail-agent/` に、Gmail 係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0016）。
本人の OAuth の同意（`gmail.readonly` だけ）で Gmail を読み、自然な言葉の依頼に沿ってメールを探し、選び、短くまとめて返す
（好みや重点を添えて重要なメールを優先度順に、古いメールの検索、特定のメールの詳細）。
メールは送らず、既読やラベルも変えない。依頼のあいだで何も覚えておかない。汎用ホストの image で動く。
本人の Google Cloud での準備・認可・再認可と Secret の作り方、頼み方の例は `agents/gmail-agent/README.md`。

## ニュース係

`agents/news-agent/` に、ニュース係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0017）。
Pod の中の収集係（別のコンテナ）が、`news.json` の情報源（RSS・Atom）を 1 時間ごとに取り込んで PVC に貯め、
係は、依頼の本文に書かれた関心の方針に沿って新着の記事から候補を選んで返す。「新着」は記事を取り込んだ時刻で決め、
依頼の末尾の「前回の受け取り」の行があればその時刻より後、無ければ直近 24 時間とする。
ページを読む Pi パッケージを足した別の image（`ghcr.io/yuanying/fraction-agents-news-agent`）で動く。詳しくは `agents/news-agent/README.md`。

## deep research の係

`agents/deep-researcher/` に、deep research の係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0022）。
頼まれたことを、ウェブと public の GitHub のリポジトリを読んで時間をかけて調べ、出典の付いたレポートにして返す。
リポジトリは clone して読むだけで、実行しない。1 回の依頼は最長 60 分、同時に走るのは 1 件まで（ADR 0019）。返事はレポートとして保存する（ADR 0020）。
ページを読む Pi パッケージを足した別の image（`ghcr.io/yuanying/fraction-agents-deep-researcher`）で動く。詳しくは `agents/deep-researcher/README.md`。

## 脆弱性への対応の係

`agents/vuln-responder/` に、脆弱性への対応の係の agentDir の中身の雛形と、汎用ホストの設定の例を置く（ADR 0028）。
脆弱性の集計役（vuln-tracker）から対象ごとの脆弱性の一覧を受け、分析して、直せるものはソースのリポジトリに直す PR を、
直った版が出たものは fleet-infra（cnidaria-cni は k8s-manifests-fraction）に版上げの PR を、直せないものは fleet-infra の `security/vex/` に
OpenVEX の注釈の PR を出す（直す PR と版上げは依頼の `mode` が `fix` のときだけ）。
GitHub には github-writer（ADR 0027）を通してだけ書く。聞き返さず、同時に走るのは 1 件まで、1 件は最長 60 分。
manifest は `deploy/agents/vuln-responder`。鍵は Secret `vuln-responder-github-app` に手で置く。詳しくは `agents/vuln-responder/README.md`。

## 「前回の受け取り」の行

決まった時刻に自動で送られる依頼（なつみの郵便ポストの定期便）は、本文の末尾に
`前回の受け取り: 2026-10-11T07:00:00+09:00 (JST)` の形の行を付ける（ADR 0017）。時刻は ISO 8601 で、オフセットが付く。
前回うまく返事を受け取った時刻で、係はこれを「前回からの新着」の基準にする。前回どこまで返したかを係は覚えない。
汎用ホストは A2A の message の metadata を pi に渡さないので、係が読むのは本文の行である。

| 係 | 行の扱い |
|---|---|
| ニュース係 | その時刻より後に取り込んだ記事から選ぶ。行が無ければ直近 24 時間 |
| Gmail 係 | 本文に期間が無ければ、その時刻より後に届いたメールを対象にする。行が無ければ直近 7 日 |
| カレンダー係 | 期間は本文で決め、行は使わない。予定がいつ追加・変更されたかは見分けられない |
| 調べもの係・deep research の係・Wiki 管理人 | 使わない。本文が「前回から後の」ものを頼んだときだけ基準にする |

各係の Agent Card の説明と AGENTS.md にも、同じ扱いを書いてある。

## Kubernetes に置く

manifest は kustomize で組む。このリポジトリには、どの環境でも使える base と、エージェントごとの kustomization を置く。
ホスト名、動かすエージェントの組、エージェントごとの設定は、環境ごとの overlay に置く（ADR 0010）。

### 構成

| ディレクトリ | 中身 |
|---|---|
| `deploy/base` | 汎用ホストで 1 エージェントを動かす雛形。StatefulSet（ボリュームは `volumeClaimTemplates`）・Service・ServiceAccount と、`system:auth-delegator` の ClusterRoleBinding。名前は仮の `agent` で、単体では動かさない |
| `deploy/agents/<エージェント>` | base の名前をエージェントの名前に付け替え、そのエージェントの設定とファイルを載せる。overlay はここを参照する |
| `agents/<エージェント>` | agentDir の中身（`AGENTS.md`・`settings.json`）と設定の例。`kustomization.yaml` がこれらを ConfigMap にする |

Wiki 管理人（`deploy/agents/wiki-keeper`）が出すもの:

| 種類 | 名前 | 中身 |
|---|---|---|
| StatefulSet・Service・ServiceAccount | `wiki-keeper` | StatefulSet は replicas 1 で、`serviceName` はこの Service。Service は port 80 をコンテナの `http`（8080）へ |
| PVC | `data-wiki-keeper-0` | StatefulSet の `volumeClaimTemplates`（`data`）から作られる。ReadWriteOnce・1Gi。StorageClass は書かない |
| ConfigMap | `wiki-keeper-agent-dir` | `AGENTS.md`・`settings.json`。その版の `agents/wiki-keeper/` のもの |
| ConfigMap | `wiki-keeper-config` | `config.json`（汎用ホストの設定）・`github-gate.json`（GitHub の門番の設定）。値は架空の例 |
| Secret（参照だけ） | `wiki-keeper-github-app` | GitHub App の鍵。manifest には入れず、手で作る |
| ClusterRoleBinding | `wiki-keeper-auth-delegator` | TokenReview のため（ADR 0003） |

Pod の中のパス:

| パス | 中身 |
|---|---|
| `/agent` | pi の agentDir。PVC の `agent/` で、書き込める。ログインで作る `auth.json` がここに残る |
| `/agent/AGENTS.md`・`/agent/settings.json` | ConfigMap `wiki-keeper-agent-dir` のファイル。読み取り専用 |
| `/agent/github-gate.json` | ConfigMap `wiki-keeper-config` のファイル。読み取り専用 |
| `/data` | ホストのデータ。PVC の `data/`。Task の記録、セッション、Wiki の clone（`/data/wiki.git`） |
| `/etc/fraction-agents/config.json` | ConfigMap `wiki-keeper-config` のファイル。読み取り専用 |
| `/var/run/secrets/github-app/private-key.pem` | Secret `wiki-keeper-github-app`。Secret が無くても Pod は起動する |

- コンテナは image の `node` ユーザー（UID 1000）で動く。PVC は `fsGroup` で書けるようにする。
  PVC の `agent/` と `data/` は、init container が `node` ユーザーで作る。
- agentDir のファイルは ConfigMap からファイルごと（subPath）に差し込む。ディレクトリごと差し込むと、agentDir が読み取り専用になり、
  `auth.json` を書けない。subPath の差し込みは ConfigMap の変更を追わないが、ConfigMap の名前に中身の hash が付くので、
  変更を適用すると Pod が作り直される。
- probe は `/healthz` を見る。

調べもの係（`deploy/agents/web-researcher`）も同じ形で、次が違う。

- 名前は `web-researcher`（PVC は `data-web-researcher-0`）。ConfigMap は `web-researcher-agent-dir`（`AGENTS.md`・`settings.json`）と
  `web-researcher-config`（`config.json`・`web-research.json`）。`web-research.json` は `/agent/web-research.json` に差し込む。
- image は `ghcr.io/yuanying/fraction-agents-web-researcher`。overlay はこの名前で tag を決める。
- image が amd64 だけなので、`kubernetes.io/arch: amd64` のノードに置く。
- Chromium のために、メモリの requests を 1Gi、limits を 3Gi にする。
- Secret は無い。SearXNG の URL は `web-research.json` で渡す。

カレンダー係（`deploy/agents/calendar-keeper`）も同じ形で、次が違う。

- 名前は `calendar-keeper`（PVC は `data-calendar-keeper-0`）。ConfigMap は `calendar-keeper-agent-dir`（`AGENTS.md`・`settings.json`）と
  `calendar-keeper-config`（`config.json`・`calendar.json`）。`calendar.json` は `/agent/calendar.json` に差し込む。
- image は汎用ホストの `ghcr.io/yuanying/fraction-agents`。
- Secret `calendar-keeper-google`（キー `service-account.json`）を `/var/run/secrets/google` にマウントする。サービスアカウントの鍵で、手で作る。
  Secret が無くても Pod は起動する。その間、カレンダーの道具は失敗する。

ニュース係（`deploy/agents/news-agent`）も同じ形で、次が違う。

- 名前は `news-agent`（PVC は `data-news-agent-0`）。ConfigMap は `news-agent-agent-dir`（`AGENTS.md`・`settings.json`）と
  `news-agent-config`（`config.json`・`news.json`）。`news.json` は host の `/agent/news.json` と collector の `/etc/fraction-agents/news.json` に差し込む。
- image は `ghcr.io/yuanying/fraction-agents-news-agent`。overlay はこの名前で tag を決める。
- 収集係のコンテナ `collector` を足す。同じ image で `bin/news-collect.ts` を動かし、PVC の `data/` を `/data` にマウントして、
  記事のストアを `/data/news` に置く。
- Secret は無い。情報源は `news.json` で渡す。

deep research の係（`deploy/agents/deep-researcher`）も同じ形で、次が違う。

- 名前は `deep-researcher`（PVC は `data-deep-researcher-0`）。ConfigMap は `deep-researcher-agent-dir`（`AGENTS.md`・`settings.json`）と
  `deep-researcher-config`（`config.json`・`web-research.json`・`repositories.json`）。後の 2 つは `/agent/` の下に差し込む。
- image は `ghcr.io/yuanying/fraction-agents-deep-researcher`。overlay はこの名前で tag を決める。
- PVC を 20Gi にする。レポート（`/data/reports`）と、context ごとの clone（`/data/work/<contextId>/repos`）が載る。
- 人用のページ（ADR 0021）のポート `reports`（8081）を、コンテナと Service に足す。`config.json` の `reports.web.port` と合わせる。
  このポートを出す Ingress（別のホスト名、gated の NetworkRole）は overlay に書く。
- Secret は無い。SearXNG の URL は `web-research.json`、clone の上限は `repositories.json` で渡す。

Gmail 係（`deploy/agents/gmail-agent`）も同じ形で、次が違う。

- 名前は `gmail-agent`（PVC は `data-gmail-agent-0`）。ConfigMap は `gmail-agent-agent-dir`（`AGENTS.md`・`settings.json`）と
  `gmail-agent-config`（`config.json`・`gmail.json`）。`gmail.json` は `/agent/gmail.json` に差し込む。
- image は汎用ホストの `ghcr.io/yuanying/fraction-agents`。
- Secret `gmail-agent-google`（キー `token.json`）を `/var/run/secrets/gmail` にマウントする。本人の OAuth の資格で、本人が認可して手で作る。
  Secret が無くても Pod は起動する。その間、Gmail の道具は失敗する。

GitHub への書き込みの sidecar（ADR 0027）は、どの係にも付けられる kustomize の Component（`deploy/components/github-writer`）である。
係の kustomization の `components` に足すと、StatefulSet に次が足される。描画の例は `deploy/examples/github-writer`。

- コンテナ `github-writer`。汎用ホストの image で `bin/github-writer.ts` を動かす。`127.0.0.1` で listen するので probe は無い。
- emptyDir `github-writer-mirror`（2Gi まで）。github-writer は書き込みで、host は読み取り専用で `/var/run/github-writer/mirror` に mount する。
- 設定 `github-writer.json`。係の ConfigMap（volume `config`）のキーで、host の `/agent/github-writer.json` と github-writer の `/etc/fraction-agents/github-writer.json` に差し込む。
- Secret `github-writer-app`（キー `private-key.pem`）。github-writer の `/var/run/secrets/github-app` にだけ mount する。手で作る。Secret が無くても Pod は起動する。
  同じ名前空間の 2 つの係で使うときは、係の kustomization で volume `github-writer-app` の Secret の名前を付け替える。
- `shareProcessNamespace: false`。コンテナ同士のプロセスが見えると、鍵を隔てる意味がなくなる。

### overlay で決めるもの

overlay は、エージェントの kustomization を remote base で参照し、`?ref=v<版>` で版を固定する。
image の tag も同じ版にする。例（値は架空）:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: fraction-agents
resources:
  - github.com/yuanying/fraction-agents//deploy/agents/wiki-keeper?ref=v0.1.2
  - ingress.yaml
images:
  - name: ghcr.io/yuanying/fraction-agents
    newTag: 0.1.2
configMapGenerator:
  - name: wiki-keeper-config
    behavior: replace
    files:
      - config.json
      - github-gate.json
patches:
  - target: {kind: StatefulSet, name: wiki-keeper}
    patch: |-
      - op: add
        path: /spec/volumeClaimTemplates/0/spec/storageClassName
        value: standard
```

- 名前空間（`fraction-agents`）。base とエージェントの kustomization は名前空間を書かない。
- image の tag。base は tag を書かないので、overlay が必ず指定する。
- PVC の StorageClass と、backup に含めるか。StorageClass は、上の例のように StatefulSet の `volumeClaimTemplates` にパッチを当てて決める。
  `volumeClaimTemplates` は StatefulSet を作った後には変えられないので、最初の apply の前に決めておく（ADR 0011）。
- `wiki-keeper-config` の中身。`config.json` の `publicUrl` と `allowedCallers`、`github-gate.json` の全体。
- Ingress。Service の port 80 に向ける。
- 呼び出し元の ServiceAccount（`owner`・`claude`・`natsumi` など）。
- push の送り先として許す接頭辞（`config.json` の `pushNotifications`）と、係の Pod からその送り先への egress（上の「push 通知」、ADR 0032）。

### Deployment から移る

v0.1.1 までの base は、Deployment と別の PVC（`<エージェント>-data`）でエージェントを動かしていた（ADR 0011）。

- overlay の PVC へのパッチを、上の例のように StatefulSet へのパッチに書き換える。
- apply の前に、古い Deployment を消す（`kubectl delete deployment/wiki-keeper -n fraction-agents`）。残すと、同じ Service の後ろに 2 つの Pod が並ぶ。
- 新しい PVC `data-wiki-keeper-0` は空で始まる。ChatGPT Plus のログインはやり直す。
- 古い PVC `wiki-keeper-data` は apply では消えない。要らなくなったら手で消す。

### Secret を作る

GitHub App の鍵は Git にも kustomize にも入れず、手で Secret にする。

```bash
kubectl create secret generic wiki-keeper-github-app -n fraction-agents \
  --from-file=private-key.pem=/path/to/app.private-key.pem
```

- 鍵のキーは `private-key.pem` にする。`github-gate.json` の `app.privateKeyFile` は `/var/run/secrets/github-app/private-key.pem` を指す。
- Secret が無くても Pod は起動する。その間、push と PR の作成は失敗する。
- Secret を作った後、または鍵を差し替えた後は Pod を作り直す（`kubectl rollout restart statefulset/wiki-keeper -n fraction-agents`）。

カレンダー係のサービスアカウントの鍵も同じく手で Secret にする。

```bash
kubectl create secret generic calendar-keeper-google -n fraction-agents \
  --from-file=service-account.json=/path/to/service-account-key.json
```

- 鍵のキーは `service-account.json` にする。`calendar.json` の `serviceAccountKeyFile` は `/var/run/secrets/google/service-account.json` を指す。
- 係は token を取るたびに鍵を読むので、Secret の変更が Pod に届けば（kubelet が同期するまで 1 分ほど）作り直さずに新しい鍵を使う。

Gmail 係の資格も手で Secret にする。資格のファイルは、本人が `pi-package/bin/gmail-authorize.ts` で作る（手順は `agents/gmail-agent/README.md`）。

```bash
kubectl create secret generic gmail-agent-google -n fraction-agents \
  --from-file=token.json=./gmail-token.json
```

- 資格のキーは `token.json` にする。`gmail.json` の `credentialsFile` は `/var/run/secrets/gmail/token.json` を指す。
- 係は access token を取るたびに資格を読むので、Secret の変更が Pod に届けば作り直さずに新しい資格を使う。

### ChatGPT Plus にログインする

ログインは、エージェントの Pod の中で pi を対話で起動し、device code の方式で行う（ADR 0008）。

```bash
kubectl exec -it -n fraction-agents wiki-keeper-0 -- env PI_CODING_AGENT_DIR=/agent pi -ne
```

`-ne` で拡張を読まずに起動する。ログインに拡張は要らないので、拡張の設定や読み込みの具合に左右されずにログインできる。

1. pi の中で `/login` を開き、ChatGPT Plus（`openai-codex`）を選ぶ。
2. 方式は device code（headless）を選ぶ。表示された URL を手元のブラウザで開き、コードを入れる。
3. ログインが済むと、`/agent/auth.json` ができる。pi を終える。

- `auth.json` は PVC にあるので、Pod を作り直しても残る。ログインが切れたら同じ手順でやり直す。
- 対話の pi は、呼び出し元の依頼で動く pi と同じ agentDir を使う。ログインのほかの作業はしない。

### image

tag `v<版>` を push すると、GitHub Actions が `ghcr.io/yuanying/fraction-agents:<版>`（`v` を除いた版）と、
調べもの係の `ghcr.io/yuanying/fraction-agents-web-researcher:<版>`（Dockerfile の target `web-researcher`）と、
ニュース係の `ghcr.io/yuanying/fraction-agents-news-agent:<版>`（target `news-agent`）と、
deep research の係の `ghcr.io/yuanying/fraction-agents-deep-researcher:<版>`（target `deep-researcher`）を build して push する。
PR では build だけを確かめる。初めて push した package は private で作られるので、GitHub の画面で public にする。

週に一度（月曜 09:00 JST）、前回の `vX.Y.Z` の tag からのコミットが Renovate か vuln-responder のものだけで、`.github/` と `renovate.json` のほかに変更があれば、
`release` のワークフローが image を push してから、次のパッチ版の注釈つきの tag を打つ（ADR 0024）。人のコミットが入っていれば何もしない。
`vuln-responder/` で始まるブランチの PR が `main` にマージされたときも、そのマージコミットで同じ判定をして、すぐに出す（ADR 0029）。
人のコミットで止まったときは、その run の job summary に、止めたコミットと手で出すコマンドが出る。
