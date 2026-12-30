# Pulari artwork

The project owner supplied the PNG paintings in public/Assets/Art. All twelve months use these paintings. Margazhi uses Markazhi.png (2496 × 1664), the higher-resolution of two supplied versions. The project owner identified the visible marks as Gemini watermarks. The original artist, generation settings and artwork licence were not supplied. Confirm redistribution rights before publishing. No rights in the paintings are inferred from the code licence.

The unmodified masters are kept locally outside the build in .scratch/masters/Art, including both Markazhi candidates. The 12 selected PNGs with the visible corner marks removed are in .scratch/masters/Clean, the default input for artwork builds. Back up both ignored directories. Run `bash scripts/art.sh [master-directory]` with ImageMagick 7 to produce sRGB WebP files for phones (648 px), larger screens (1080 px) and print (2160 px). The offline build includes these derivatives.
