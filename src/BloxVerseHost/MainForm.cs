using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net.Http;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace BloxVerseHost;

public sealed class MainForm : Form
{
    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

    private static readonly HttpClient SharedHttp = new() { Timeout = TimeSpan.FromSeconds(45) };

    private readonly WebView2 _webView;
    private readonly string[] _args;
    private readonly string _exePath;
    private readonly string _exeDir;
    private readonly string _worldsDir;
    private bool _isFullscreen;
    private FormWindowState _prevWindowState;
    private FormBorderStyle _prevBorderStyle;
    private Rectangle _prevBounds;

    public MainForm(string[] args)
    {
        _args = args ?? Array.Empty<string>();
        _exePath = Environment.ProcessPath ?? Application.ExecutablePath;
        _exeDir = Path.GetDirectoryName(_exePath) ?? AppContext.BaseDirectory;
        _worldsDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "LahmacunBlox",
            "Worlds"
        );
        Directory.CreateDirectory(_worldsDir);

        AutoScaleMode = AutoScaleMode.Dpi;
        BackColor = Color.FromArgb(17, 18, 22);
        ForeColor = Color.White;
        MinimumSize = new Size(900, 540);
        Size = new Size(1200, 700);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;

#if STUDIO_BUILD
        Text = "LahmacunStudio";
        LoadEmbeddedIcon("web/studio.ico");
#else
        Text = "LahmacunBlox";
        LoadEmbeddedIcon("web/game.ico");
#endif

        RegisterUrlProtocolsSafe();
        TryEnsureLocalBackendServer();

        _webView = new WebView2
        {
            Dock = DockStyle.Fill,
            DefaultBackgroundColor = Color.FromArgb(11, 15, 23)
        };
        Controls.Add(_webView);

        Shown += async (_, _) =>
        {
            EnableDarkTitleBar();
            await InitializeEngineAsync();
        };
    }

    private void RegisterUrlProtocolsSafe()
    {
        try
        {
            string gameExe = Path.Combine(_exeDir, "LahmacunBlox.exe");
            if (!File.Exists(gameExe)) gameExe = _exePath;

            string studioExe = Path.Combine(_exeDir, "LahmacunStudio.exe");
            if (!File.Exists(studioExe))
            {
                string altStudio = Path.Combine(_exeDir, "LahmacunBloxStudio.exe");
                studioExe = File.Exists(altStudio) ? altStudio : _exePath;
            }

            RegisterSingleProtocol("lahmacunblox", "URL:LahmacunBlox Protocol", gameExe, "");
            RegisterSingleProtocol("lahmacunstudio", "URL:LahmacunStudio Protocol", studioExe, "--studio ");
        }
        catch { }
    }

    private static void RegisterSingleProtocol(string scheme, string desc, string exePath, string extraArg)
    {
        using var key = Registry.CurrentUser.CreateSubKey($@"Software\Classes\{scheme}");
        if (key == null) return;
        key.SetValue("", desc);
        key.SetValue("URL Protocol", "");
        using var iconKey = key.CreateSubKey("DefaultIcon");
        iconKey?.SetValue("", $"\"{exePath}\",0");
        using var cmdKey = key.CreateSubKey(@"shell\open\command");
        cmdKey?.SetValue("", $"\"{exePath}\" {extraArg}\"%1\"");
    }

    private void EnableDarkTitleBar()
    {
        try
        {
            int useDark = 1;
            DwmSetWindowAttribute(Handle, 20, ref useDark, sizeof(int));
        }
        catch { }
    }

    private async void TryEnsureLocalBackendServer()
    {
        try
        {
            string serverScript = Path.Combine(_exeDir, "server", "server.js");
            if (!File.Exists(serverScript)) return;

            bool needsStart = true;
            try
            {
                using var hc = new HttpClient { Timeout = TimeSpan.FromMilliseconds(900) };
                var health = await hc.GetStringAsync("http://127.0.0.1:4777/api/health");
                if (health.Contains("\"7.0.0\"")) needsStart = false;
            }
            catch { }

            if (!needsStart) return;

            var psi = new ProcessStartInfo
            {
                FileName = "node",
                Arguments = $"\"{serverScript}\"",
                WorkingDirectory = Path.Combine(_exeDir, "server"),
                CreateNoWindow = true,
                UseShellExecute = false
            };
            Process.Start(psi);
        }
        catch { }
    }

    private void LoadEmbeddedIcon(string resourceName)
    {
        try
        {
            using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(resourceName);
            if (s != null) Icon = new Icon(s);
        }
        catch { }
    }

    private string BuildBootConfigJson()
    {
        string mode = "hub";
        string? customWorldJson = null;
        string? launchGameId = null;
        string? launchRoomId = null;

#if STUDIO_BUILD
        mode = "studio";
#endif

        foreach (var a in _args)
        {
            if (string.Equals(a, "--studio", StringComparison.OrdinalIgnoreCase))
            {
                mode = "studio";
            }
            else if (a.StartsWith("lahmacunblox://", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    var u = new Uri(a);
                    var q = u.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries);
                    foreach (var kv in q)
                    {
                        var parts = kv.Split('=', 2);
                        if (parts.Length == 2)
                        {
                            string k = Uri.UnescapeDataString(parts[0]);
                            string v = Uri.UnescapeDataString(parts[1]);
                            if (k == "gameId") launchGameId = v;
                            else if (k == "roomId") launchRoomId = v;
                        }
                    }
                }
                catch { }
            }
            else if (a.StartsWith("lahmacunstudio://", StringComparison.OrdinalIgnoreCase))
            {
                mode = "studio";
            }
            else if (a.EndsWith(".blox", StringComparison.OrdinalIgnoreCase) && File.Exists(a))
            {
                customWorldJson = File.ReadAllText(a, Encoding.UTF8);
                if (mode != "studio") mode = "play_custom";
            }
        }

        string exeBase = Path.GetFileNameWithoutExtension(_exePath);
        if (!string.Equals(exeBase, "LahmacunBlox", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(exeBase, "LahmacunStudio", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(exeBase, "LahmacunBloxStudio", StringComparison.OrdinalIgnoreCase))
        {
            string sidecarBlox = Path.Combine(_exeDir, exeBase + ".blox");
            if (File.Exists(sidecarBlox))
            {
                customWorldJson = File.ReadAllText(sidecarBlox, Encoding.UTF8);
                mode = "play_custom";
                try
                {
                    using var doc = JsonDocument.Parse(customWorldJson);
                    if (doc.RootElement.TryGetProperty("meta", out var meta) &&
                        meta.TryGetProperty("title", out var tProp))
                    {
                        Text = $"{tProp.GetString()} — LahmacunBlox";
                    }
                }
                catch { }
            }
        }

        var sb = new StringBuilder();
        sb.Append("{\"mode\":").Append(JsonSerializer.Serialize(mode)).Append(",\"platform\":\"pc_native\"");
        if (launchGameId != null) sb.Append(",\"launchGameId\":").Append(JsonSerializer.Serialize(launchGameId));
        if (launchRoomId != null) sb.Append(",\"launchRoomId\":").Append(JsonSerializer.Serialize(launchRoomId));
        if (customWorldJson != null) sb.Append(",\"world\":").Append(customWorldJson);
        sb.Append('}');
        return sb.ToString();
    }

    private async System.Threading.Tasks.Task InitializeEngineAsync()
    {
        try
        {
            string exeBase = Path.GetFileNameWithoutExtension(_exePath);
            string userDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "LahmacunBlox",
                "RuntimeProfile_" + exeBase
            );
            Directory.CreateDirectory(userDataDir);

            var envOpts = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
            var env = await CoreWebView2Environment.CreateAsync(null, userDataDir, envOpts);
            await _webView.EnsureCoreWebView2Async(env);

            var core = _webView.CoreWebView2;
            core.Settings.IsStatusBarEnabled = false;
            // Allow standard Copy/Paste context menu ONLY inside editable inputs/textareas (e.g. Gemini API key & Script IDE!)
            core.Settings.AreDefaultContextMenusEnabled = true;
            core.ContextMenuRequested += (_, ce) =>
            {
                if (!ce.ContextMenuTarget.IsEditable)
                {
                    ce.Handled = true;
                }
            };
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;

            core.PermissionRequested += (_, e) =>
            {
                e.State = CoreWebView2PermissionState.Allow;
            };

            core.AddWebResourceRequestedFilter("https://bloxverse.local/*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += OnWebResourceRequested;
            core.WebMessageReceived += OnWebMessageReceived;
            core.DocumentTitleChanged += (_, _) =>
            {
                if (!string.IsNullOrWhiteSpace(core.DocumentTitle))
                {
                    Text = core.DocumentTitle;
                }
            };

            string bootJson = BuildBootConfigJson();
            await core.AddScriptToExecuteOnDocumentCreatedAsync($"window.__BOOT_CONFIG__ = {bootJson};");

            core.Navigate("https://bloxverse.local/index.html");
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "3D Motor başlatılırken hata oluştu (Microsoft Edge WebView2 gerekli):\n" + ex.Message,
                "LahmacunBlox Hatası",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
        }
    }

    private void OnWebResourceRequested(object? sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        try
        {
            var uri = new Uri(e.Request.Uri);
            string relPath = uri.AbsolutePath.TrimStart('/');
            if (string.IsNullOrEmpty(relPath)) relPath = "index.html";

            string resourceKey = "web/" + relPath;
            using var resStream = Assembly.GetExecutingAssembly().GetManifestResourceStream(resourceKey);
            if (resStream == null)
            {
                e.Response = _webView.CoreWebView2.Environment.CreateWebResourceResponse(
                    null, 404, "Not Found", "Content-Type: text/plain"
                );
                return;
            }

            var mem = new MemoryStream();
            resStream.CopyTo(mem);
            mem.Position = 0;

            string mime = relPath.EndsWith(".html") ? "text/html; charset=utf-8"
                        : relPath.EndsWith(".css") ? "text/css; charset=utf-8"
                        : relPath.EndsWith(".js") ? "application/javascript; charset=utf-8"
                        : relPath.EndsWith(".ico") ? "image/x-icon"
                        : "application/octet-stream";

            e.Response = _webView.CoreWebView2.Environment.CreateWebResourceResponse(
                mem, 200, "OK", $"Content-Type: {mime}\r\nCache-Control: no-cache"
            );
        }
        catch { }
    }

    private async void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            if (string.IsNullOrEmpty(e.Source) || !e.Source.StartsWith("https://bloxverse.local/", StringComparison.OrdinalIgnoreCase))
            {
                return;
            }
            string raw = e.TryGetWebMessageAsString();
            using var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            string reqId = root.TryGetProperty("reqId", out var rProp) ? (rProp.GetString() ?? "") : "";
            string action = root.TryGetProperty("action", out var aProp) ? (aProp.GetString() ?? "") : "";
            var payload = root.TryGetProperty("payload", out var pProp) ? pProp.Clone() : default;

            switch (action)
            {
                case "toggleFullscreen":
                    ToggleFullscreen();
                    Reply(reqId, new { ok = true });
                    break;

                case "geminiInteract":
                {
                    string apiKey = payload.TryGetProperty("apiKey", out var kp) ? (kp.GetString() ?? "") : "";
                    string bodyJson = payload.TryGetProperty("bodyJson", out var bp) ? (bp.GetString() ?? "{}") : "{}";
                    apiKey = apiKey.Trim().Replace("\"", "").Replace("'", "");
                    if (string.IsNullOrWhiteSpace(apiKey))
                    {
                        Reply(reqId, new { ok = false, status = 400, json = "{\"error\":{\"message\":\"API key missing\"}}" });
                        break;
                    }
                    try
                    {
                        using var reqMsg = new HttpRequestMessage(HttpMethod.Post, "https://generativelanguage.googleapis.com/v1/interactions");
                        reqMsg.Headers.TryAddWithoutValidation("x-goog-api-key", apiKey);
                        reqMsg.Content = new StringContent(bodyJson, Encoding.UTF8, "application/json");
                        using var resp = await SharedHttp.SendAsync(reqMsg);
                        string respBody = await resp.Content.ReadAsStringAsync();
                        Reply(reqId, new { ok = resp.IsSuccessStatusCode, status = (int)resp.StatusCode, json = respBody });
                    }
                    catch (Exception hx)
                    {
                        Reply(reqId, new { ok = false, status = 500, json = JsonSerializer.Serialize(new { error = new { message = hx.Message } }) });
                    }
                    break;
                }

                case "saveFileDialog":
                {
                    string defName = payload.TryGetProperty("defaultName", out var dn) ? (dn.GetString() ?? "oyunum.rbxlx") : "oyunum.rbxlx";
                    string content = payload.TryGetProperty("json", out var j) ? (j.GetString() ?? "") : "";
                    using var sfd = new SaveFileDialog
                    {
                        Title = "Dosyayı Kaydet (.rbxlx / .rbxmx / .blox)",
                        Filter = "Roblox XML Place (*.rbxlx)|*.rbxlx|Roblox XML Model (*.rbxmx)|*.rbxmx|LahmacunBlox Dünya (*.blox)|*.blox",
                        InitialDirectory = _worldsDir,
                        FileName = defName
                    };
                    if (sfd.ShowDialog(this) == DialogResult.OK)
                    {
                        File.WriteAllText(sfd.FileName, content, Encoding.UTF8);
                        Reply(reqId, new { saved = true, path = sfd.FileName });
                    }
                    else
                    {
                        Reply(reqId, new { saved = false });
                    }
                    break;
                }

                case "resolveRbxThumbs":
                {
                    string ids = payload.TryGetProperty("ids", out var ip) ? (ip.GetString() ?? "") : "";
                    try
                    {
                        string cleanIds = string.Join(",", ids.Split(',', StringSplitOptions.RemoveEmptyEntries));
                        string json = await SharedHttp.GetStringAsync($"https://thumbnails.roblox.com/v1/assets?assetIds={Uri.EscapeDataString(cleanIds)}&size=420x420&format=Png&isCircular=false");
                        Reply(reqId, new { ok = true, json });
                    }
                    catch
                    {
                        Reply(reqId, new { ok = false, json = "{}" });
                    }
                    break;
                }

                case "openFileDialog":
                {
                    using var ofd = new OpenFileDialog
                    {
                        Title = "Roblox (.rbxl, .rbxm, .rbxlx, .rbxmx), Source/GMod (.gma, .bsp) veya .blox Dosyası Aç",
                        Filter = "Desteklenen Tüm Dosyalar (*.rbxl;*.rbxm;*.rbxlx;*.rbxmx;*.gma;*.bsp;*.blox;*.json)|*.rbxl;*.rbxm;*.rbxlx;*.rbxmx;*.gma;*.bsp;*.blox;*.json",
                        InitialDirectory = _worldsDir
                    };
                    if (ofd.ShowDialog(this) == DialogResult.OK)
                    {
                        string ext = Path.GetExtension(ofd.FileName).ToLowerInvariant();
                        if (ext == ".blox" || ext == ".json")
                        {
                            string json = File.ReadAllText(ofd.FileName, Encoding.UTF8);
                            Reply(reqId, new { ok = true, name = Path.GetFileName(ofd.FileName), json });
                        }
                        else
                        {
                            byte[] bytes = File.ReadAllBytes(ofd.FileName);
                            Reply(reqId, new { ok = true, name = Path.GetFileName(ofd.FileName), base64 = Convert.ToBase64String(bytes) });
                        }
                    }
                    else
                    {
                        Reply(reqId, new { ok = false });
                    }
                    break;
                }

                case "exportStandaloneExe":
                {
                    string title = payload.TryGetProperty("title", out var tp) ? (tp.GetString() ?? "LahmacunOyunu") : "LahmacunOyunu";
                    string json = payload.TryGetProperty("json", out var jp) ? (jp.GetString() ?? "{}") : "{}";
                    string safeName = SanitizeFileName(title);

                    using var fbd = new FolderBrowserDialog
                    {
                        Description = $"{safeName}.exe paketinin kaydedileceği klasörü seçin"
                    };
                    if (fbd.ShowDialog(this) == DialogResult.OK)
                    {
                        string outDir = Path.Combine(fbd.SelectedPath, safeName + "_Paketi");
                        Directory.CreateDirectory(outDir);
                        string targetExe = Path.Combine(outDir, safeName + ".exe");
                        string targetBlox = Path.Combine(outDir, safeName + ".blox");
                        File.Copy(_exePath, targetExe, true);
                        File.WriteAllText(targetBlox, json, Encoding.UTF8);
                        Reply(reqId, new { ok = true, exePath = targetExe });
                    }
                    else
                    {
                        Reply(reqId, new { ok = false });
                    }
                    break;
                }

                case "saveLibraryWorld":
                {
                    string id = payload.TryGetProperty("id", out var idp) ? (idp.GetString() ?? "world") : "world";
                    string json = payload.TryGetProperty("json", out var jp) ? (jp.GetString() ?? "{}") : "{}";
                    string rootFull = Path.GetFullPath(_worldsDir) + Path.DirectorySeparatorChar;
                    string path = Path.GetFullPath(Path.Combine(_worldsDir, SanitizeFileName(id) + ".blox"));
                    if (!path.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase)) break;
                    File.WriteAllText(path, json, Encoding.UTF8);
                    Reply(reqId, new { ok = true });
                    break;
                }

                case "listLibraryWorlds":
                {
                    var list = new List<string>();
                    if (Directory.Exists(_worldsDir))
                    {
                        foreach (var f in Directory.GetFiles(_worldsDir, "*.blox"))
                        {
                            try { list.Add(File.ReadAllText(f, Encoding.UTF8)); } catch { }
                        }
                    }
                    Reply(reqId, new { ok = true, worlds = list });
                    break;
                }

                case "deleteLibraryWorld":
                {
                    string id = payload.TryGetProperty("id", out var idp) ? (idp.GetString() ?? "") : "";
                    string rootFull = Path.GetFullPath(_worldsDir) + Path.DirectorySeparatorChar;
                    string path = Path.GetFullPath(Path.Combine(_worldsDir, SanitizeFileName(id) + ".blox"));
                    if (!path.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase)) break;
                    if (File.Exists(path)) File.Delete(path);
                    Reply(reqId, new { ok = true });
                    break;
                }
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine(ex);
        }
    }

    private void Reply(string reqId, object obj)
    {
        if (string.IsNullOrEmpty(reqId) || _webView.CoreWebView2 == null) return;
        var dict = new Dictionary<string, object?> { ["reqId"] = reqId };
        foreach (var prop in obj.GetType().GetProperties())
        {
            dict[prop.Name] = prop.GetValue(obj);
        }
        string json = JsonSerializer.Serialize(dict);
        _webView.CoreWebView2.PostWebMessageAsJson(json);
    }

    private void ToggleFullscreen()
    {
        if (!_isFullscreen)
        {
            _prevWindowState = WindowState;
            _prevBorderStyle = FormBorderStyle;
            _prevBounds = Bounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = Screen.FromControl(this).Bounds;
            _isFullscreen = true;
        }
        else
        {
            FormBorderStyle = _prevBorderStyle;
            WindowState = _prevWindowState;
            if (WindowState == FormWindowState.Normal) Bounds = _prevBounds;
            _isFullscreen = false;
        }
    }

    private static string SanitizeFileName(string raw)
    {
        foreach (char c in Path.GetInvalidFileNameChars())
        {
            raw = raw.Replace(c, '_');
        }
        return string.IsNullOrWhiteSpace(raw) ? "BloxOyun" : raw.Trim();
    }
}
