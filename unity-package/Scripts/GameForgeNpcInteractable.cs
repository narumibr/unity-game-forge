using UnityEngine;

namespace GameForge
{
    /// <summary>
    /// Marks an NPC in the 3D scene that can trigger a GameForge dialogue from the database.
    /// </summary>
    public class GameForgeNpcInteractable : MonoBehaviour
    {
        [Header("NPC & Dialogue")]
        public string npcName = "Elder Ash";
        public string dialogueId = "dlg_elder_ash";
        public float interactRadius = 4.0f;
        public bool completed;

        public bool IsPlayerInRange(Vector3 playerPos)
        {
            Vector3 a = new Vector3(transform.position.x, 0f, transform.position.z);
            Vector3 b = new Vector3(playerPos.x, 0f, playerPos.z);
            return Vector3.Distance(a, b) <= interactRadius;
        }

        private void OnDrawGizmosSelected()
        {
            Gizmos.color = new Color(0.25f, 0.85f, 0.95f, 0.55f);
            Gizmos.DrawWireSphere(transform.position, interactRadius);
        }
    }
}
