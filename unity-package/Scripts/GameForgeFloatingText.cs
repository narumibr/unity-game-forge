using UnityEngine;

namespace GameForge
{
    /// <summary>
    /// Lightweight world-space floating text for combat damage, crits, heals, and rewards.
    /// Uses Unity's built-in TextMesh so it works in both URP and Built-in without extra dependencies.
    /// </summary>
    public class GameForgeFloatingText : MonoBehaviour
    {
        private TextMesh _textMesh;
        private float _duration = 1.15f;
        private float _floatSpeed = 2.2f;
        private float _elapsed;
        private Color _baseColor = Color.white;

        public static GameForgeFloatingText Spawn(
            Vector3 worldPosition,
            string text,
            Color color,
            float duration = 1.15f,
            float floatSpeed = 2.2f,
            float scale = 0.12f)
        {
            var go = new GameObject("GameForgeFloatingText");
            go.transform.position = worldPosition;

            var ft = go.AddComponent<GameForgeFloatingText>();
            ft._duration = Mathf.Max(0.2f, duration);
            ft._floatSpeed = floatSpeed;
            ft._baseColor = color;

            var tm = go.AddComponent<TextMesh>();
            tm.text = text;
            tm.color = color;
            tm.fontSize = 48;
            tm.characterSize = scale;
            tm.anchor = TextAnchor.MiddleCenter;
            tm.alignment = TextAlignment.Center;
            tm.fontStyle = FontStyle.Bold;
            ft._textMesh = tm;

            return ft;
        }

        private void LateUpdate()
        {
            _elapsed += Time.deltaTime;
            if (_elapsed >= _duration)
            {
                Destroy(gameObject);
                return;
            }

            transform.position += Vector3.up * (_floatSpeed * Time.deltaTime);

            Camera cam = Camera.main;
            if (cam != null)
            {
                transform.rotation = Quaternion.LookRotation(transform.position - cam.transform.position);
            }

            if (_textMesh != null)
            {
                float progress = _elapsed / _duration;
                float alpha = progress > 0.6f ? Mathf.Lerp(1f, 0f, (progress - 0.6f) / 0.4f) : 1f;
                Color c = _baseColor;
                c.a = alpha;
                _textMesh.color = c;
            }
        }
    }
}
