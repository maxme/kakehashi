plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

// A stable signing key, so that each APK installs over the previous one. Without it, every CI runner
// signs with its own fresh debug key and Android refuses the update. CI provides the key through
// KAKEHASHI_KEYSTORE (a file) and its passwords; without it the debug key is used, as before.
val stableKeystore: String? = System.getenv("KAKEHASHI_KEYSTORE")?.takeIf { it.isNotBlank() }
logger.lifecycle("Debug APK signing: " + (if (stableKeystore != null) "stable key" else "debug key of this machine"))

// The version code grows with every commit, as the version name does on the web (git rev-list --count HEAD).
val commitCount: Int = runCatching {
    ProcessBuilder("git", "rev-list", "--count", "HEAD").directory(rootDir).start()
        .inputStream.bufferedReader().readText().trim().toInt()
}.getOrDefault(1)

android {
    namespace = "org.kakehashi.android"
    compileSdk = 36

    defaultConfig {
        applicationId = "org.kakehashi.android"
        minSdk = 26
        targetSdk = 36
        versionCode = commitCount
        versionName = "0.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        create("stable") {
            if (stableKeystore != null) {
                storeFile = file(stableKeystore)
                storePassword = System.getenv("KAKEHASHI_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KAKEHASHI_KEY_ALIAS")
                keyPassword = System.getenv("KAKEHASHI_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        debug {
            if (stableKeystore != null) signingConfig = signingConfigs.getByName("stable")
        }
        release {
            // Not debuggable, and compiled with the profiles of the libraries (ProfileInstaller). R8 stays off:
            // its keep rules are not checked yet.
            isMinifyEnabled = false
            // The same key as the debug APKs before: an update installs over the previous build, data kept.
            if (stableKeystore != null) signingConfig = signingConfigs.getByName("stable")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material:material-icons-core")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.navigation:navigation-compose:2.8.5")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")
    // Installs the Baseline Profiles of the libraries (Compose) when the app is installed: faster first launch.
    implementation("androidx.profileinstaller:profileinstaller:1.4.1")

    androidTestImplementation(platform("androidx.compose:compose-bom:2024.12.01"))
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    debugImplementation("androidx.compose.ui:ui-test-manifest")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.xerial:sqlite-jdbc:3.46.1.3")
}
