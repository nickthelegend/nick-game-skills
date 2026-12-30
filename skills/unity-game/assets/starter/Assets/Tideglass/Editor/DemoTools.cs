using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using Object = UnityEngine.Object;

namespace Tideglass
{
    public static class DemoTools
    {
        const string Parent = "Assets/Tideglass";
        const string Folder = Parent + "/Generated";
        const string Path = Folder + "/Tideglass.unity";

        static bool CanOpen()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
                throw new InvalidOperationException("Leave Play Mode before running Tideglass tools.");
            if (!Application.isBatchMode) return EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo();
            for (int i = 0; i < SceneManager.sceneCount; i++)
                if (SceneManager.GetSceneAt(i).isDirty)
                    throw new InvalidOperationException("Refusing to discard an unsaved scene.");
            return true;
        }

        [MenuItem("Tools/Tideglass/Create demo scene")]
        public static void Create()
        {
            if (Directory.Exists(Folder) || File.Exists(Folder + ".meta"))
                throw new InvalidOperationException("Generated already exists. Open " + Path + " or use a fresh project.");
            if (!CanOpen()) return;
            if (string.IsNullOrEmpty(AssetDatabase.CreateFolder(Parent, "Generated")))
                throw new InvalidOperationException("Cannot create " + Folder);

            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var board = new GameObject("Tideglass").AddComponent<TideglassBoard>();
            board.View = new GameObject("Map camera", typeof(AudioListener)).AddComponent<Camera>();
            board.View.tag = "MainCamera";
            board.View.orthographic = true;
            board.View.orthographicSize = 3.4f;
            board.View.clearFlags = CameraClearFlags.SolidColor;
            board.View.backgroundColor = new Color(.04f, .14f, .24f);
            board.View.transform.rotation = Quaternion.Euler(58, 0, 0);
            board.View.transform.position = Vector3.up * .26f - board.View.transform.forward * 10;
            var sun = new GameObject("Morning sun").AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.transform.rotation = Quaternion.Euler(53, -34, 0);
            sun.shadows = LightShadows.Soft;
            sun.intensity = 1.35f;

            // Bake mesh and material references in the scene so builds retain them.
            var palette = new Dictionary<int, Material>();
            Transform Piece(Transform parent, string name, Vector3 position, Vector3 size, int rgb,
                            PrimitiveType kind = PrimitiveType.Cube)
            {
                var item = GameObject.CreatePrimitive(kind);
                item.name = name;
                item.transform.SetParent(parent, false);
                item.transform.localPosition = position;
                item.transform.localScale = size;
                Object.DestroyImmediate(item.GetComponent<Collider>());
                var renderer = item.GetComponent<MeshRenderer>();
                if (!palette.TryGetValue(rgb, out Material material))
                {
                    if (!renderer.sharedMaterial || !renderer.sharedMaterial.shader.isSupported)
                        throw new InvalidOperationException("Use a 3D template with a working default material.");
                    material = new Material(renderer.sharedMaterial);
                    var tint = new Color32((byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb, 255);
                    if (material.HasProperty("_BaseColor")) material.SetColor("_BaseColor", tint);
                    else if (material.HasProperty("_Color")) material.SetColor("_Color", tint);
                    else throw new InvalidOperationException("Unsupported material. Select the correct shader for this pipeline.");
                    AssetDatabase.CreateAsset(material, Folder + "/Tint" + rgb.ToString("X6") + ".mat");
                    palette.Add(rgb, material);
                }
                renderer.sharedMaterial = material;
                return item.transform;
            }

            Transform Group(string name, Vector3 position)
            {
                Transform t = new GameObject(name).transform;
                t.SetParent(board.transform, false);
                t.position = position;
                return t;
            }

            const int Snow = 0xfff1d5, Gold = 0xffcb40, Coral = 0xff5039, Ink = 0x153445;
            Piece(board.transform, "Sea", Vector3.down * .25f, new Vector3(24, .1f, 24), 0x123e57);
            board.Warnings = new Transform[Crossing.Width * Crossing.Height];
            board.Lanterns = new Transform[board.Warnings.Length];
            for (int y = 0; y < Crossing.Height; y++)
            for (int x = 0; x < Crossing.Width; x++)
            {
                int i = y * Crossing.Width + x;
                Vector3 p = TideglassBoard.World(x, y);
                char tile = Crossing.Tile(x, y);
                if (tile == '#')
                {
                    Piece(board.transform, "Reef", p, Vector3.one * .52f, Ink).rotation = Quaternion.Euler(28, 40, 8);
                    continue;
                }
                Piece(board.transform, "Channel " + i, p - Vector3.up * .09f, new Vector3(.94f, .2f, .94f),
                    (x + y) % 2 == 0 ? 0x267d85 : 0x30969b);
                if (x > 0 && x < Crossing.Width - 1)
                {
                    Transform warning = Group("Tide " + i, p + Vector3.up * .04f);
                    board.Warnings[i] = warning;
                    foreach (int angle in new[] { -45, 45 })
                        Piece(warning, "Breakers", Vector3.zero, new Vector3(.96f, .04f, .14f), Coral)
                            .localRotation = Quaternion.Euler(0, angle, 0);
                    warning.gameObject.SetActive(x == 3);
                }
                if (tile == '*')
                {
                    board.Lanterns[i] = Piece(board.transform, "Light", p + Vector3.up * .38f,
                        Vector3.one * .35f, Gold);
                    board.Lanterns[i].rotation = Quaternion.Euler(45, 0, 45);
                }
                if (tile != 'L') continue;
                var tower = Group("Lighthouse", p + Vector3.right * .25f);
                Piece(tower, "Wall", Vector3.up * .37f, new Vector3(.32f, .37f, .32f), Snow, PrimitiveType.Cylinder);
                Piece(tower, "Stripe", Vector3.up * .48f, new Vector3(.34f, .09f, .34f), Coral, PrimitiveType.Cylinder);
                Piece(tower, "Cap", Vector3.up * .78f, new Vector3(.42f, .06f, .42f), Ink, PrimitiveType.Cylinder);
                board.Beacon = Piece(tower, "Flame", Vector3.up * .99f, Vector3.one * .36f, Gold, PrimitiveType.Sphere);
                board.Beacon.gameObject.SetActive(false);
            }
            board.Skiff = Group("Skiff", TideglassBoard.World(0, 0) + Vector3.up * .17f);
            Piece(board.Skiff, "Hull", Vector3.zero, new Vector3(.39f, .27f, .67f), Coral, PrimitiveType.Sphere);
            Piece(board.Skiff, "Mast", Vector3.up * .29f, new Vector3(.04f, .48f, .04f), Ink);
            Piece(board.Skiff, "Sail", new Vector3(-.13f, .35f, 0), new Vector3(.25f, .29f, .055f), Snow)
                .localRotation = Quaternion.Euler(0, -25, -15);
            if (!EditorSceneManager.SaveScene(scene, Path)) throw new IOException("Cannot save " + Path);
            Debug.Log("Tideglass scene created. Validate, then press Play.");
        }

        [MenuItem("Tools/Tideglass/Validate demo scene")]
        public static void Validate()
        {
            CrossingChecks.Run();
            if (!File.Exists(Path)) throw new FileNotFoundException("Run Create demo scene first.", Path);
            if (!CanOpen()) return;
            // Reopen the saved scene to exercise actual serialized links.
            Scene scene = EditorSceneManager.OpenScene(Path, OpenSceneMode.Single);
            var board = Object.FindFirstObjectByType<TideglassBoard>();
            int count = Crossing.Width * Crossing.Height;
            if (!board || board.gameObject.scene != scene || !board.View || !board.View.orthographic ||
                !board.Beacon || !board.Skiff || board.Lanterns == null || board.Lanterns.Length != count ||
                board.Warnings == null || board.Warnings.Length != count)
                throw new InvalidOperationException("Missing game or camera reference.");
            for (int i = 0; i < count; i++)
            {
                int x = i % Crossing.Width;
                char tile = Crossing.Tile(x, i / Crossing.Width);
                if (tile == '*' && !board.Lanterns[i]) throw new InvalidOperationException("Missing light " + i);
                if (tile != '#' && x > 0 && x < Crossing.Width - 1 && !board.Warnings[i])
                    throw new InvalidOperationException("Missing tide marker " + i);
            }
            foreach (var mesh in board.GetComponentsInChildren<MeshRenderer>(true))
                if (!mesh.sharedMaterial || !mesh.sharedMaterial.shader.isSupported)
                    throw new InvalidOperationException("Broken material on " + mesh.name);
            Debug.Log("Tideglass validation passed: rules, scene references and materials.");
        }
    }
}
